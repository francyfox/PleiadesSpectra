import { encodeFrame } from "../server-link/frame";
import type { ServerLink } from "../server-link/server-link";
import type { FrameEncoder } from "./video-encoder.service";

export interface FrameSender {
	send(rgba: Uint8ClampedArray, timestampUs: number): void;
}

export function createRawSender(link: ServerLink): FrameSender {
	return {
		send(rgba, timestampUs) {
			link.sendFrame(encodeFrame(timestampUs, rgba));
		},
	};
}

/**
 * A compressed chunk builds on the ones before it, so none may be lost on the way. When the connection or the
 * encoder falls behind, the picture is skipped before it is encoded.
 */
export function createCompressedSender(
	link: ServerLink,
	encoder: FrameEncoder,
): FrameSender {
	return {
		send(rgba, timestampUs) {
			if (link.isCongested() || encoder.isBusy()) return;
			encoder.encode(rgba, timestampUs);
		},
	};
}
