import { browser } from "wxt/browser";
import {
	DEFAULT_SERVER_URL,
	normalizeServerUrl,
} from "./server-address/server-address.utils";
import {
	toVideoCompression,
	type VideoCompression,
} from "./video-encoder/video-compression.model";

const SHOW_LOGS_KEY = "showLogs";
export const PLUGINS_ENABLED_KEY = "pluginsEnabled";

export async function loadShowLogs(): Promise<boolean> {
	const stored = await browser.storage.local.get(SHOW_LOGS_KEY);
	return stored[SHOW_LOGS_KEY] === true;
}

export async function saveShowLogs(enabled: boolean): Promise<void> {
	await browser.storage.local.set({ [SHOW_LOGS_KEY]: enabled });
}

/** The main switch of the popup: on unless it was switched off. */
export async function loadPluginsEnabled(): Promise<boolean> {
	const stored = await browser.storage.local.get(PLUGINS_ENABLED_KEY);
	return stored[PLUGINS_ENABLED_KEY] !== false;
}

export async function savePluginsEnabled(enabled: boolean): Promise<void> {
	await browser.storage.local.set({ [PLUGINS_ENABLED_KEY]: enabled });
}

const SERVER_URL_KEY = "serverUrl";

export async function loadServerUrl(): Promise<string> {
	const stored = await browser.storage.local.get(SERVER_URL_KEY);
	const value = stored[SERVER_URL_KEY];
	return typeof value === "string"
		? (normalizeServerUrl(value) ?? DEFAULT_SERVER_URL)
		: DEFAULT_SERVER_URL;
}

export async function saveServerUrl(url: string): Promise<void> {
	await browser.storage.local.set({ [SERVER_URL_KEY]: url });
}

const COMPRESSION_KEY = "videoCompression";

export async function loadCompression(): Promise<VideoCompression> {
	const stored = await browser.storage.local.get(COMPRESSION_KEY);
	return toVideoCompression(stored[COMPRESSION_KEY]);
}

export async function saveCompression(
	compression: VideoCompression,
): Promise<void> {
	await browser.storage.local.set({ [COMPRESSION_KEY]: compression });
}

const CRASH_REPORTS_KEY = "crashReports";

/** Crash reports and startup timings: sent unless the user switched them off. */
export async function loadCrashReports(): Promise<boolean> {
	const stored = await browser.storage.local.get(CRASH_REPORTS_KEY);
	return stored[CRASH_REPORTS_KEY] !== false;
}

export async function saveCrashReports(enabled: boolean): Promise<void> {
	await browser.storage.local.set({ [CRASH_REPORTS_KEY]: enabled });
}
