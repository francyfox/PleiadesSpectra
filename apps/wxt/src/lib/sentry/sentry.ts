import { browser } from "wxt/browser";
import { loadCrashReports } from "../popup-settings";
import { createErrorReporter, type ErrorReporter } from "./sentry.service";
import { isOwnStack } from "./sentry.utils";
import type { StartSpan } from "./startup-spans";

/** Content script → background: an error of the extension's own code on a page. */
export interface ReportErrorMessage {
	type: "sentry/report-error";
	name: string;
	message: string;
	stack: string;
}

const DSN = import.meta.env.WXT_SENTRY_DSN;

/** Reporting needs a DSN and a built extension: development and forks without the key send nothing. */
function isReportingEnabled(): boolean {
	return Boolean(DSN) && import.meta.env.PROD;
}

function ownOrigin(): string {
	return browser.runtime.getURL("/");
}

function toError(value: unknown): Error {
	return value instanceof Error ? value : new Error(String(value));
}

let reporter: ErrorReporter | null = null;

function ensureReporter(): ErrorReporter | null {
	if (!isReportingEnabled()) return null;
	reporter ??= createErrorReporter({
		dsn: DSN as string,
		release: browser.runtime.getManifest().version,
		environment: "production",
		ownOrigin: ownOrigin(),
		isAllowed: loadCrashReports,
	});
	return reporter;
}

/** The background, popup, options and camera pages: the errors of their own code go to Sentry, if the user allows it. */
export function startErrorReporting(): void {
	const active = ensureReporter();
	if (!active) return;
	addEventListener("error", (event) => active.capture(toError(event.error)));
	addEventListener("unhandledrejection", (event) =>
		active.capture(toError(event.reason)),
	);
}

/**
 * For the content script, which lives on any page, and the offscreen document, which cannot read the user's switch.
 * They never talk to Sentry and never take an error whose stack is not a file of this extension. What passes goes
 * to the background, which reports it.
 */
export function startErrorForwarding(): void {
	if (!isReportingEnabled()) return;
	const origin = ownOrigin();
	const forward = (value: unknown) => {
		const error = toError(value);
		if (!isOwnStack(error.stack, origin)) return;
		const message: ReportErrorMessage = {
			type: "sentry/report-error",
			name: error.name,
			message: error.message,
			stack: error.stack ?? "",
		};
		browser.runtime.sendMessage(message).catch(() => {});
	};
	addEventListener("error", (event) => forward(event.error));
	addEventListener("unhandledrejection", (event) => forward(event.reason));
}

export function isReportErrorMessage(
	value: unknown,
): value is ReportErrorMessage {
	return (
		typeof value === "object" &&
		value !== null &&
		(value as { type?: unknown }).type === "sentry/report-error"
	);
}

/** Rebuilds the forwarded error with its original stack. */
export function reportForwardedError(message: ReportErrorMessage): void {
	const error = new Error(message.message);
	error.name = message.name;
	error.stack = message.stack;
	ensureReporter()?.capture(error);
}

const noSpan = { end: () => {} };

/** Starts a timed span in the background; without reporting it does nothing. */
export const startMeasuredSpan: StartSpan = (name, op) =>
	ensureReporter()?.startSpan(name, op) ?? noSpan;
