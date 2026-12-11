import { describe, expect, test } from "bun:test";
import type { ServerMessage } from "@repo/protocol";
import { config } from "#modules/config/config";
import { createConnection, handleIncoming } from "./connection";

const start = { type: "start", width: 640, height: 480, codec: "vp9" };

describe("a client that sends compressed video", () => {
	test("is told how to install ffmpeg when the server has none", async () => {
		const previousKey = config.SMARTSPECTRA_API_KEY;
		Object.assign(config, { SMARTSPECTRA_API_KEY: "test" });
		const sent: ServerMessage[] = [];
		const connection = createConnection();

		await handleIncoming(connection, start, (message) => sent.push(message), {
			createWorker: () => {
				throw new Error("the SDK must not start");
			},
			checkDecoder: () => "ffmpeg is not installed",
		});
		Object.assign(config, { SMARTSPECTRA_API_KEY: previousKey });

		expect(sent).toEqual([
			{ type: "error", message: "ffmpeg is not installed", retryable: false },
		]);
		expect(connection.decoder).toBeNull();
	});
});
