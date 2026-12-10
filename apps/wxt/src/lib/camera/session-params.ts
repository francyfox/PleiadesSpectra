import { isSignalName, type SignalName } from "@repo/protocol";
import {
	DEFAULT_SERVER_URL,
	normalizeServerUrl,
} from "../server-address/server-address.utils";
import {
	DEFAULT_COMPRESSION,
	toVideoCompression,
	type VideoCompression,
} from "../video-encoder/video-compression.model";

export interface CameraSessionOptions {
	isDebug(): boolean;
	/** Signals for the session that is about to open. */
	signals(): SignalName[];
	/** Whether the popup is showing the face mask now. */
	wantsMask(): boolean;
	/** The server chosen in the popup. */
	serverUrl(): string;
	/** How to compress the video, chosen in the popup. */
	compression(): VideoCompression;
}

/** The camera page cannot read the extension's storage, so the settings of a session are handed over in the address. */
export function withSessionParams(
	url: string,
	options: CameraSessionOptions,
): string {
	const params = new URLSearchParams();
	if (options.isDebug()) params.set("debug", "1");
	if (options.wantsMask()) params.set("mask", "1");
	const signals = options.signals();
	if (signals.length > 0) params.set("signals", signals.join(","));
	if (options.serverUrl() !== DEFAULT_SERVER_URL)
		params.set("server", options.serverUrl());
	if (options.compression() !== DEFAULT_COMPRESSION)
		params.set("compression", options.compression());
	const query = params.toString();
	return query ? `${url}?${query}` : url;
}

/** `?signals=pose,pulse` set by the background; unknown names are dropped. */
export function readRequestedSignals(search: string): SignalName[] {
	const list = new URLSearchParams(search).get("signals") ?? "";
	return list.split(",").filter(isSignalName);
}

export function readServerUrl(search: string): string {
	const server = new URLSearchParams(search).get("server") ?? "";
	return normalizeServerUrl(server) ?? DEFAULT_SERVER_URL;
}

export function readCompression(search: string): VideoCompression {
	return toVideoCompression(new URLSearchParams(search).get("compression"));
}
