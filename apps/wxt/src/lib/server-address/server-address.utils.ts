/** `WXT_SERVER_URL` of the build; without it, the server on this computer. */
export const DEFAULT_SERVER_URL: string =
	import.meta.env.WXT_SERVER_URL || "http://localhost:3001";

/**
 * The same rule as `normalizeServerUrl`, for the `pattern` attribute of the field: `https` (or no protocol) for any
 * host, `http` for this computer only. The browser compiles it with the `v` flag, hence the escaped slashes.
 */
export const SERVER_URL_PATTERN = String.raw`\s*((https:\/\/)?([^\s\/:?#\[\]]+|\[[0-9a-fA-F:]+\])|http:\/\/(localhost|127\.0\.0\.1|\[::1\]))(:\d{1,5})?([\/?#]\S*)?\s*`;

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

function parseUrl(text: string): URL | null {
	try {
		return new URL(text);
	} catch {
		return null;
	}
}

/**
 * The origin of what the user typed, or null when it cannot be used. The camera picture travels to this address, so
 * plain `http` is accepted only for this computer. An empty field means the default.
 */
export function normalizeServerUrl(input: string): string | null {
	const text = input.trim();
	if (!text) return DEFAULT_SERVER_URL;
	const url = parseUrl(text.includes("://") ? text : `https://${text}`);
	if (!url) return null;
	if (url.protocol === "https:") return url.origin;
	if (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname))
		return url.origin;
	return null;
}

/** `https://host` → `wss://host/ws`. */
export function toStreamUrl(serverUrl: string): string {
	return `${serverUrl.replace(/^http/, "ws")}/ws`;
}
