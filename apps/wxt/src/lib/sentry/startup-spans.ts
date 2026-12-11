import type { CameraEvent } from "../camera/camera-events";
import type { MeasuredSpan } from "./sentry.service";

export type StartSpan = (name: string, op: string) => MeasuredSpan;

export const CAMERA_START_SPAN = "camera.start";
export const FIRST_PULSE_SPAN = "pulse.first-measurement";

/**
 * Times the two waits people feel: from opening the camera to the server's `ready`, and from `ready` to the
 * first pulse. A span for a camera that closed or failed is dropped, not sent: only completed waits say something.
 */
export function createStartupSpans(startSpan: StartSpan) {
	let cameraStart: MeasuredSpan | null = null;
	let firstPulse: MeasuredSpan | null = null;

	const drop = () => {
		cameraStart = null;
		firstPulse = null;
	};

	return {
		cameraOpening(): void {
			drop();
			cameraStart = startSpan(CAMERA_START_SPAN, "camera");
		},
		cameraClosed: drop,
		handleCameraEvent(event: CameraEvent): void {
			if (event.kind === "failed" || event.kind === "lost") {
				drop();
				return;
			}
			if (event.kind !== "server") return;
			const { message } = event;
			if (message.type === "ready" && cameraStart) {
				cameraStart.end(true);
				cameraStart = null;
				firstPulse = startSpan(FIRST_PULSE_SPAN, "signal");
			} else if (
				message.type === "signal" &&
				message.sample.signal === "pulse" &&
				firstPulse
			) {
				firstPulse.end(true);
				firstPulse = null;
			}
		},
	};
}

export type StartupSpans = ReturnType<typeof createStartupSpans>;
