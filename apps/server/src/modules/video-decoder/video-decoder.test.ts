import { describe, expect, test } from "bun:test";
import { type VideoCodec, videoCodecs } from "@repo/protocol";
import { createVideoDecoder } from "./video-decoder.service";
import {
	createFrameSplitter,
	ffmpegInstallCommand,
} from "./video-decoder.utils";

describe("ffmpegInstallCommand", () => {
	test.each([
		["ID=ubuntu\nID_LIKE=debian", "sudo apt install ffmpeg"],
		["ID=manjaro\nID_LIKE=arch", "sudo pacman -S ffmpeg"],
		['ID="rocky"\nID_LIKE="rhel centos fedora"', "sudo dnf install ffmpeg"],
		["ID=alpine", "sudo apk add ffmpeg"],
	])("%s", (osRelease, command) => {
		expect(ffmpegInstallCommand("linux", osRelease)).toBe(command);
	});

	test("knows macOS and Windows, and admits an unknown system", () => {
		expect(ffmpegInstallCommand("darwin", "")).toBe("brew install ffmpeg");
		expect(ffmpegInstallCommand("win32", "")).toBe("winget install ffmpeg");
		expect(ffmpegInstallCommand("linux", "ID=plan9")).toBeNull();
	});
});

test("createFrameSplitter joins and cuts the bytes into whole frames", () => {
	const frames: number[][] = [];
	const split = createFrameSplitter(3, (frame) =>
		frames.push([...new Uint8Array(frame)]),
	);
	split(new Uint8Array([1, 2]));
	split(new Uint8Array([3, 4, 5, 6, 7]));
	expect(frames).toEqual([
		[1, 2, 3],
		[4, 5, 6],
	]);
});

const WIDTH = 64;
const HEIGHT = 48;
const FRAMES = 10;

const ENCODERS: Record<VideoCodec, string[]> = {
	vp9: [
		"-c:v",
		"libvpx-vp9",
		"-deadline",
		"realtime",
		"-lag-in-frames",
		"0",
		"-f",
		"ivf",
	],
	h264: [
		"-c:v",
		"libx264",
		"-profile:v",
		"baseline",
		"-tune",
		"zerolatency",
		"-bsf:v",
		"h264_metadata=aud=insert",
		"-f",
		"h264",
	],
	av1: [
		"-c:v",
		"libaom-av1",
		"-usage",
		"realtime",
		"-cpu-used",
		"8",
		"-lag-in-frames",
		"0",
		"-f",
		"ivf",
	],
};

async function runFfmpeg(args: string[]): Promise<ArrayBuffer> {
	const ffmpeg = Bun.spawn(["ffmpeg", "-loglevel", "error", ...args]);
	return new Response(ffmpeg.stdout).arrayBuffer();
}

function cutIvf(file: ArrayBuffer): ArrayBuffer[] {
	const chunks: ArrayBuffer[] = [];
	for (let offset = 32; offset < file.byteLength; ) {
		const size = new DataView(file).getUint32(offset, true);
		chunks.push(file.slice(offset + 12, offset + 12 + size));
		offset += 12 + size;
	}
	return chunks;
}

/** An access unit delimiter (`00 00 00 01 09`) opens every frame of the H.264 test stream. */
function cutH264(file: ArrayBuffer): ArrayBuffer[] {
	const bytes = new Uint8Array(file);
	const starts: number[] = [];
	for (let i = 0; i + 4 < bytes.length; i++)
		if (
			!bytes[i] &&
			!bytes[i + 1] &&
			!bytes[i + 2] &&
			bytes[i + 3] === 1 &&
			bytes[i + 4] === 9
		)
			starts.push(i);
	return starts.map((start, i) => file.slice(start, starts[i + 1]));
}

/** Chunks made by ffmpeg itself, one per frame, as the browser's encoder gives them. */
async function encodeTestVideo(codec: VideoCodec): Promise<ArrayBuffer[]> {
	const source = `testsrc2=size=${WIDTH}x${HEIGHT}:rate=30`;
	const file = await runFfmpeg([
		"-f",
		"lavfi",
		"-i",
		source,
		"-frames:v",
		String(FRAMES),
		"-pix_fmt",
		"yuv420p",
		...ENCODERS[codec],
		"pipe:1",
	]);
	return codec === "h264" ? cutH264(file) : cutIvf(file);
}

describe.skipIf(!Bun.which("ffmpeg"))("createVideoDecoder", () => {
	test.each([...videoCodecs])(
		"gives the %s frames back while the stream is still open",
		async (codec) => {
			const chunks = await encodeTestVideo(codec);
			const decoded: { timestampUs: number; bytes: number }[] = [];
			const decoder = createVideoDecoder({
				codec,
				width: WIDTH,
				height: HEIGHT,
				onFrame: (frame) =>
					decoded.push({
						timestampUs: frame.timestampUs,
						bytes: frame.pixels.byteLength,
					}),
				onFailure: () => {},
			});

			for (const [index, pixels] of chunks.entries()) {
				decoder.decode({ timestampUs: 1000 + index, pixels });
				await Bun.sleep(30);
			}
			await Bun.sleep(500);
			decoder.close();

			console.log(`${codec}: decoded ${decoded.length} of ${chunks.length}`);
			expect(decoded.length).toBeGreaterThanOrEqual(FRAMES - 3);
			expect(decoded[0]).toEqual({
				timestampUs: 1000,
				bytes: WIDTH * HEIGHT * 4,
			});
		},
		15_000,
	);
});
