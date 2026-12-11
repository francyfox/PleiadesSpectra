import type { ErrorEvent } from "@sentry/browser";

/** The fields both kinds of event share, errors and transactions. */
type ScrubbableEvent = Pick<
	ErrorEvent,
	"request" | "user" | "breadcrumbs" | "server_name" | "contexts"
>;

/**
 * Errors that describe the user's situation, not a bug: the local server is not running, the camera is
 * denied or missing, the page was closed or the extension was updated under an open page.
 */
export const IGNORED_ERROR_PATTERNS: RegExp[] = [
	/Extension context invalidated/i,
	/Receiving end does not exist/i,
	/message port closed before a response/i,
	/The message port closed/i,
	/ResizeObserver loop/i,
	/Failed to fetch/i,
	/NetworkError when attempting to fetch/i,
	/WebSocket/i,
	/NotAllowedError|NotFoundError|NotReadableError|OverconstrainedError/,
	/Permission (denied|dismissed)/i,
	/AbortError/,
];

/** The most events one extension page may send; a loop that throws every frame must not flood the quota. */
export const MAX_EVENTS_PER_SESSION = 20;

function framesOf(event: ErrorEvent) {
	return (event.exception?.values ?? []).flatMap(
		(value) => value.stacktrace?.frames ?? [],
	);
}

/** True when at least one frame of the stack is a file of this extension. */
export function hasOwnFrame(event: ErrorEvent, ownOrigin: string): boolean {
	return framesOf(event).some((frame) => frame.filename?.startsWith(ownOrigin));
}

export function isIgnoredMessage(event: ErrorEvent): boolean {
	const texts = (event.exception?.values ?? []).map(
		(value) => `${value.type ?? ""}: ${value.value ?? ""}`,
	);
	return texts.some((text) =>
		IGNORED_ERROR_PATTERNS.some((pattern) => pattern.test(text)),
	);
}

/** Page errors, user scripts, other extensions and the user's own situation are none of the developer's business. */
export function shouldDropEvent(event: ErrorEvent, ownOrigin: string): boolean {
	return !hasOwnFrame(event, ownOrigin) || isIgnoredMessage(event);
}

/** The page address, the user, the breadcrumbs and the browser details say what the person reads, so none of it leaves. */
export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
	return {
		...event,
		request: undefined,
		user: undefined,
		breadcrumbs: [],
		server_name: undefined,
		contexts: { ...event.contexts, culture: undefined },
	};
}

/** True when the stack text names a file of this extension: the content script must not forward the page's own errors. */
export function isOwnStack(stack: string | undefined, ownOrigin: string) {
	return stack?.includes(ownOrigin) ?? false;
}

/** Runs `prepare` only with the user's consent; when the choice cannot be read, nothing is sent. */
export async function whenAllowed<T>(
	isAllowed: () => Promise<boolean>,
	prepare: () => T | null,
): Promise<T | null> {
	const allowed = await isAllowed().catch(() => false);
	return allowed ? prepare() : null;
}
