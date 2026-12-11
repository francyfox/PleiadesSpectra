import { readFileSync } from "node:fs";
import type { VideoCodec } from "@repo/protocol";
import type { ParsedFrame } from "#modules/stream/frame";
import {
	createFrameSplitter,
	ffmpegInstallCommand,
	missingFfmpegMessage,
	videoStreamFormats,
} from "./video-decoder.utils";

const BYTES_PER_PIXEL = 4;

export interface VideoDecoderOptions {
	codec: VideoCodec;
	width: number;
	height: number;
	/** A decoded RGBA frame with the timestamp its chunk came with. */
	onFrame: (frame: ParsedFrame) => void;
	/** ffmpeg stopped on its own: no more frames will come. */
	onFailure: (message: string) => void;
}

export interface VideoDecoder {
	decode(chunk: ParsedFrame): void;
	close(): void;
}

function readOsRelease(): string {
	try {
		return readFileSync("/etc/os-release", "utf8");
	} catch {
		return "";
	}
}

/** Why compressed video cannot be decoded here, or null when ffmpeg is there. */
export function checkFfmpeg(): string | null {
	if (Bun.which("ffmpeg")) return null;
	return missingFfmpegMessage(
		ffmpegInstallCommand(process.platform, readOsRelease()),
	);
}

/**
 * The flags keep ffmpeg from holding frames back: one thread, no probing ahead, every frame out as it comes.
 * `-fflags nobuffer` must not be added: it throws the first key frame away and nothing decodes after that.
 */
function spawnFfmpeg(inputFormat: string) {
	return Bun.spawn(
		[
			"ffmpeg",
			"-hide_banner",
			"-loglevel",
			"error",
			"-flags",
			"low_delay",
			"-probesize",
			"32",
			"-analyzeduration",
			"0",
			"-threads",
			"1",
			"-f",
			inputFormat,
			"-i",
			"pipe:0",
			"-fps_mode",
			"passthrough",
			"-pix_fmt",
			"rgba",
			"-f",
			"rawvideo",
			"pipe:1",
		],
		{ stdin: "pipe", stdout: "pipe", stderr: "inherit" },
	);
}

/** One ffmpeg process per camera session: encoded chunks go in, RGBA frames come out in the same order. */
export function createVideoDecoder(options: VideoDecoderOptions): VideoDecoder {
	const format = videoStreamFormats[options.codec];
	const ffmpeg = spawnFfmpeg(format.inputFormat);
	const timestamps: number[] = [];
	let isClosed = false;
	const split = createFrameSplitter(
		options.width * options.height * BYTES_PER_PIXEL,
		(pixels) => {
			const timestampUs = timestamps.shift();
			if (timestampUs !== undefined && !isClosed)
				options.onFrame({ timestampUs, pixels });
		},
	);

	const readFrames = async () => {
		for await (const bytes of ffmpeg.stdout) split(bytes);
	};
	void readFrames().catch(() => {});
	void ffmpeg.exited.then((code) => {
		if (!isClosed) options.onFailure(`ffmpeg stopped with exit code ${code}`);
	});

	const header = format.header(options.width, options.height);
	if (header) ffmpeg.stdin.write(header);

	return {
		decode(chunk) {
			if (isClosed) return;
			timestamps.push(chunk.timestampUs);
			ffmpeg.stdin.write(
				format.pack(chunk.timestampUs, new Uint8Array(chunk.pixels)),
			);
			ffmpeg.stdin.flush();
		},
		close() {
			if (isClosed) return;
			isClosed = true;
			ffmpeg.kill("SIGKILL");
		},
	};
}
