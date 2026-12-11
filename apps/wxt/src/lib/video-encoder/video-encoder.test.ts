import { describe, expect, test } from "bun:test";
import type { ServerLink } from "../server-link/server-link";
import { createCompressedSender } from "./frame-sender";
import {
	compressionOption,
	supportedCompression,
	toVideoCompression,
} from "./video-compression.model";
import type { FrameEncoder } from "./video-encoder.service";

function setup(isCongested: boolean, isBusy: boolean) {
	const encoded: number[] = [];
	const sender = createCompressedSender(
		{ isCongested: () => isCongested } as ServerLink,
		{
			isBusy: () => isBusy,
			encode: (_rgba, timestampUs) => encoded.push(timestampUs),
		} as FrameEncoder,
	);
	sender.send(new Uint8ClampedArray(4), 1);
	return encoded;
}

describe("createCompressedSender", () => {
	test("encodes a frame when the way is free", () => {
		expect(setup(false, false)).toEqual([1]);
	});

	test("skips the picture before encoding when anything falls behind", () => {
		expect(setup(true, false)).toEqual([]);
		expect(setup(false, true)).toEqual([]);
	});
});

test("compression is VP9 unless it was switched off", () => {
	expect(toVideoCompression(undefined)).toBe("vp9");
	expect(toVideoCompression("off")).toBe("off");
});

test("a codec the browser cannot encode is disabled and says why", () => {
	expect(compressionOption("av1", ["av1"])).toEqual({
		label: "AV1: not supported by this browser",
		isDisabled: true,
	});
	expect(compressionOption("vp9", ["av1"]).isDisabled).toBe(false);
});

test("a saved codec that is not supported gives way to one that is", () => {
	expect(supportedCompression("av1", ["av1"])).toBe("vp9");
	expect(supportedCompression("h264", [])).toBe("h264");
	expect(supportedCompression("vp9", ["vp9", "h264", "av1"])).toBe("off");
});
