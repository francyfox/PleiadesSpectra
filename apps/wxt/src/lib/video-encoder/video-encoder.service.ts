import { type VideoCodec, videoCodecs } from "@repo/protocol";

const CAMERA_WIDTH = 640;
const CAMERA_HEIGHT = 480;

/**
 * High for 640×480: the pulse is read from tiny changes of skin colour, which a low bitrate would smooth away.
 * Still about sixty times less than raw frames.
 */
const BITRATE = 5_000_000;
const FRAME_RATE = 30;

/** The profile and level of each codec for 640×480; H.264 as Annex B, the form ffmpeg reads without a container. */
const CODEC_SETTINGS: Record<VideoCodec, Partial<VideoEncoderConfig>> = {
	vp9: { codec: "vp09.00.10.08" },
	h264: { codec: "avc1.42E01F", avc: { format: "annexb" } },
	av1: { codec: "av01.0.04M.08" },
};

/** More frames waiting than this means the encoder cannot keep up. */
const MAX_QUEUED_FRAMES = 2;

export interface FrameEncoderOptions {
	codec: VideoCodec;
	width: number;
	height: number;
	onChunk: (chunk: Uint8Array, timestampUs: number) => void;
	onFailure: (error: Error) => void;
}

export interface FrameEncoder {
	/** The encoder still works on earlier frames; the next one should be skipped. */
	isBusy(): boolean;
	encode(rgba: Uint8ClampedArray, timestampUs: number): void;
	close(): void;
}

function encoderConfig({
	codec,
	width,
	height,
}: Pick<
	FrameEncoderOptions,
	"codec" | "width" | "height"
>): VideoEncoderConfig {
	return {
		...(CODEC_SETTINGS[codec] as { codec: string }),
		width,
		height,
		bitrate: BITRATE,
		framerate: FRAME_RATE,
		latencyMode: "realtime",
	};
}

/** Whether this browser can encode the codec at that size. */
export async function isCodecSupported(
	codec: VideoCodec,
	width = CAMERA_WIDTH,
	height = CAMERA_HEIGHT,
): Promise<boolean> {
	if (!("VideoEncoder" in globalThis)) return false;
	try {
		const config = encoderConfig({ codec, width, height });
		return (await VideoEncoder.isConfigSupported(config)).supported === true;
	} catch {
		return false;
	}
}

export async function findUnsupportedCodecs(): Promise<VideoCodec[]> {
	const supported = await Promise.all(
		videoCodecs.map((codec) => isCodecSupported(codec)),
	);
	return videoCodecs.filter((_, index) => !supported[index]);
}

/** The browser's encoder for the codec, or null where it has none. */
export async function createFrameEncoder(
	options: FrameEncoderOptions,
): Promise<FrameEncoder | null> {
	const { codec, width, height } = options;
	if (!(await isCodecSupported(codec, width, height))) return null;
	const config = encoderConfig(options);

	const encoder = new VideoEncoder({
		output(chunk) {
			const bytes = new Uint8Array(chunk.byteLength);
			chunk.copyTo(bytes);
			options.onChunk(bytes, chunk.timestamp);
		},
		error: options.onFailure,
	});
	encoder.configure(config);

	return {
		isBusy: () => encoder.encodeQueueSize > MAX_QUEUED_FRAMES,
		encode(rgba, timestampUs) {
			if (encoder.state !== "configured") return;
			const frame = new VideoFrame(rgba as Uint8ClampedArray<ArrayBuffer>, {
				format: "RGBA",
				codedWidth: options.width,
				codedHeight: options.height,
				timestamp: timestampUs,
			});
			encoder.encode(frame);
			frame.close();
		},
		close() {
			if (encoder.state !== "closed") encoder.close();
		},
	};
}
