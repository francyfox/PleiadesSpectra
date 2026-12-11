import {
	BrowserClient,
	dedupeIntegration,
	defaultStackParser,
	getCurrentScope,
	linkedErrorsIntegration,
	makeFetchTransport,
	Scope,
	startInactiveSpan,
} from "@sentry/browser";
import {
	MAX_EVENTS_PER_SESSION,
	scrubEvent,
	shouldDropEvent,
	whenAllowed,
} from "./sentry.utils";

/**
 * Every span here is a rare, hand-made one (a camera start, a first pulse), so all of them are sent: a low rate
 * would leave a handful of users with nothing to look at.
 */
const TRACES_SAMPLE_RATE = 1;

export interface MeasuredSpan {
	end(ok: boolean): void;
}

export interface ErrorReporterOptions {
	dsn: string;
	release: string;
	environment: string;
	/** `chrome-extension://<id>/`: the only place a reported stack may come from. */
	ownOrigin: string;
	/** The user's switch, asked before every send, so turning it off works at once. */
	isAllowed: () => Promise<boolean>;
}

/**
 * Sentry on its own client and scope: `Sentry.init` would hook the global handlers and breadcrumbs, and in an
 * extension that means the page's errors. Nothing here is registered globally.
 */
export function createErrorReporter(options: ErrorReporterOptions) {
	let sent = 0;
	const client = new BrowserClient({
		dsn: options.dsn,
		release: options.release,
		environment: options.environment,
		transport: makeFetchTransport,
		stackParser: defaultStackParser,
		integrations: [dedupeIntegration(), linkedErrorsIntegration()],
		tracesSampleRate: TRACES_SAMPLE_RATE,
		traceLifecycle: "static",
		sendClientReports: false,
		beforeBreadcrumb: () => null,
		beforeSendTransaction: (event) =>
			whenAllowed(options.isAllowed, () => scrubEvent(event)),
		beforeSend: (event) =>
			whenAllowed(options.isAllowed, () => {
				if (shouldDropEvent(event, options.ownOrigin)) return null;
				if (sent >= MAX_EVENTS_PER_SESSION) return null;
				sent += 1;
				return scrubEvent(event);
			}),
	});
	const scope = new Scope();
	scope.setClient(client);
	getCurrentScope().setClient(client);
	client.init();

	return {
		capture(error: unknown): void {
			scope.captureException(error);
		},
		/** A timer for one named stretch of work; it is sent only when `end` is called. */
		startSpan(name: string, op: string): MeasuredSpan {
			const span = startInactiveSpan({ name, op, forceTransaction: true });
			return {
				end(ok) {
					span.setStatus({ code: ok ? 1 : 2 });
					span.end();
				},
			};
		},
	};
}

export type ErrorReporter = ReturnType<typeof createErrorReporter>;
