import { videoCodecs } from "@repo/protocol";

/** What the popup offers: one of the codecs, or `off` to send raw pixels (only good for a server on this computer). */
export const videoCompressions = [...videoCodecs, "off"] as const;

export type VideoCompression = (typeof videoCompressions)[number];

export const DEFAULT_COMPRESSION: VideoCompression = "vp9";

export function toVideoCompression(value: unknown): VideoCompression {
	return (
		videoCompressions.find((compression) => compression === value) ??
		DEFAULT_COMPRESSION
	);
}

const CODEC_NAMES: Record<VideoCompression, string> = {
	vp9: "VP9",
	h264: "H.264",
	av1: "AV1",
	off: "Off",
};

/**
 * The error is how far the median pulse moved from the one measured on raw video, on one 31 s
 * recording of one person. It is not the error against a pulse meter.
 */
const COMPRESSION_LABELS: Record<VideoCompression, string> = {
	vp9: "VP9 (default): ~1% pulse error",
	h264: "H.264: ~20% pulse error",
	av1: "AV1: ~1% pulse error",
	off: "Off (localhost only): 0%",
};

export interface CompressionOption {
	label: string;
	isDisabled: boolean;
}

/** How the popup lists a choice: a codec the browser cannot encode is shown but cannot be picked. */
export function compressionOption(
	compression: VideoCompression,
	unsupported: readonly string[],
): CompressionOption {
	const isDisabled = unsupported.includes(compression);
	return {
		label: isDisabled
			? `${CODEC_NAMES[compression]}: not supported by this browser`
			: COMPRESSION_LABELS[compression],
		isDisabled,
	};
}

/** A saved codec the browser cannot encode gives way to the first one it can, or to raw video. */
export function supportedCompression(
	chosen: VideoCompression,
	unsupported: readonly string[],
): VideoCompression {
	if (!unsupported.includes(chosen)) return chosen;
	return (
		videoCompressions.find((option) => !unsupported.includes(option)) ?? "off"
	);
}
