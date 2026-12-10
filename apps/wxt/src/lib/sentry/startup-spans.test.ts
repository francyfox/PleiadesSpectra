import { describe, expect, test } from "bun:test";
import type { CameraEvent } from "../camera/camera-events";
import { createStartupSpans } from "./startup-spans";

const ready = { kind: "server", message: { type: "ready" } } as CameraEvent;
const pulse = {
	kind: "server",
	message: { type: "signal", sample: { signal: "pulse" } },
} as CameraEvent;

function setup() {
	const ended: string[] = [];
	const spans = createStartupSpans((name) => ({
		end: (ok) => ended.push(`${name}:${ok}`),
	}));
	return { spans, ended };
}

describe("startup spans", () => {
	test("times the camera start and then the first pulse", () => {
		const { spans, ended } = setup();
		spans.cameraOpening();
		spans.handleCameraEvent(ready);
		spans.handleCameraEvent(pulse);
		expect(ended).toEqual([
			"camera.start:true",
			"pulse.first-measurement:true",
		]);
	});

	test("a second pulse does not end anything again", () => {
		const { spans, ended } = setup();
		spans.cameraOpening();
		spans.handleCameraEvent(ready);
		spans.handleCameraEvent(pulse);
		spans.handleCameraEvent(pulse);
		expect(ended).toHaveLength(2);
	});

	test("a camera that closes before ready sends nothing", () => {
		const { spans, ended } = setup();
		spans.cameraOpening();
		spans.cameraClosed();
		spans.handleCameraEvent(ready);
		expect(ended).toEqual([]);
	});

	test("a failure drops the wait for the pulse", () => {
		const { spans, ended } = setup();
		spans.cameraOpening();
		spans.handleCameraEvent(ready);
		spans.handleCameraEvent({ kind: "lost" });
		spans.handleCameraEvent(pulse);
		expect(ended).toEqual(["camera.start:true"]);
	});
});
