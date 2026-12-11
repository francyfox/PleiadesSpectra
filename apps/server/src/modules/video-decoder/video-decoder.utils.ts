import type { VideoCodec } from "@repo/protocol";

const IVF_FILE_HEADER_BYTES = 32;
const IVF_FRAME_HEADER_BYTES = 12;
const MICROSECONDS_PER_SECOND = 1_000_000;

/** The name of each codec inside an IVF file. H.264 is not here: its stream needs no container. */
const IVF_CODEC_TAGS = { vp9: "VP90", av1: "AV01" } as const;

type IvfCodec = keyof typeof IVF_CODEC_TAGS;

/** IVF is the smallest container ffmpeg reads VP9 and AV1 from: one file header, then each chunk with its size and time. */
function ivfFileHeader(
	codec: IvfCodec,
	width: number,
	height: number,
): Uint8Array {
	const header = new Uint8Array(IVF_FILE_HEADER_BYTES);
	const view = new DataView(header.buffer);
	header.set(new TextEncoder().encode("DKIF"), 0);
	view.setUint16(6, IVF_FILE_HEADER_BYTES, true);
	header.set(new TextEncoder().encode(IVF_CODEC_TAGS[codec]), 8);
	view.setUint16(12, width, true);
	view.setUint16(14, height, true);
	view.setUint32(16, MICROSECONDS_PER_SECOND, true);
	view.setUint32(20, 1, true);
	return header;
}

function ivfFrame(timestampUs: number, chunk: Uint8Array): Uint8Array {
	const frame = new Uint8Array(IVF_FRAME_HEADER_BYTES + chunk.byteLength);
	const view = new DataView(frame.buffer);
	view.setUint32(0, chunk.byteLength, true);
	view.setBigUint64(4, BigInt(timestampUs), true);
	frame.set(chunk, IVF_FRAME_HEADER_BYTES);
	return frame;
}

/** How the chunks of a codec are written into ffmpeg's input. */
export interface VideoStreamFormat {
	/** ffmpeg's name of the input format. */
	inputFormat: string;
	header(width: number, height: number): Uint8Array | null;
	pack(timestampUs: number, chunk: Uint8Array): Uint8Array;
}

function ivfFormat(codec: IvfCodec): VideoStreamFormat {
	return {
		inputFormat: "ivf",
		header: (width, height) => ivfFileHeader(codec, width, height),
		pack: ivfFrame,
	};
}

export const videoStreamFormats: Record<VideoCodec, VideoStreamFormat> = {
	vp9: ivfFormat("vp9"),
	av1: ivfFormat("av1"),
	h264: {
		inputFormat: "h264",
		header: () => null,
		pack: (_timestampUs, chunk) => chunk,
	},
};

/** Cuts a byte stream into pieces of `size`; what is left over waits for the next bytes. */
export function createFrameSplitter(
	size: number,
	onFrame: (frame: ArrayBuffer) => void,
) {
	let frame = new Uint8Array(size);
	let filled = 0;
	return (bytes: Uint8Array): void => {
		let offset = 0;
		while (offset < bytes.byteLength) {
			const part = bytes.subarray(offset, offset + size - filled);
			frame.set(part, filled);
			filled += part.byteLength;
			offset += part.byteLength;
			if (filled < size) return;
			onFrame(frame.buffer);
			frame = new Uint8Array(size);
			filled = 0;
		}
	};
}

const LINUX_COMMANDS: [distribution: RegExp, command: string][] = [
	[/\b(debian|ubuntu)\b/, "sudo apt install ffmpeg"],
	[/\barch\b/, "sudo pacman -S ffmpeg"],
	[/\b(fedora|rhel|centos)\b/, "sudo dnf install ffmpeg"],
	[/\balpine\b/, "sudo apk add ffmpeg"],
	[/suse/, "sudo zypper install ffmpeg"],
];

/** The `ID` and `ID_LIKE` lines of `/etc/os-release`, which name the distribution and its family. */
function distributionOf(osRelease: string): string {
	return osRelease
		.split("\n")
		.filter((line) => /^ID(_LIKE)?=/.test(line))
		.join(" ")
		.replace(/ID(_LIKE)?=|"/g, "");
}

/** The command that installs ffmpeg on this system, or null when the system is not known. */
export function ffmpegInstallCommand(
	platform: NodeJS.Platform,
	osRelease: string,
): string | null {
	if (platform === "darwin") return "brew install ffmpeg";
	if (platform === "win32") return "winget install ffmpeg";
	const distribution = distributionOf(osRelease);
	const match = LINUX_COMMANDS.find(([name]) => name.test(distribution));
	return match?.[1] ?? null;
}

export function missingFfmpegMessage(command: string | null): string {
	const install = command
		? `Install it with: ${command}`
		: "Install it with your package manager";
	return `ffmpeg is not installed on the server. ${install}. Then restart the server, or turn compression off in the extension settings.`;
}
