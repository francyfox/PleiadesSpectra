import { describe, expect, test } from "bun:test";
import type { ErrorEvent } from "@sentry/browser";
import {
	isOwnStack,
	scrubEvent,
	shouldDropEvent,
	whenAllowed,
} from "./sentry.utils";

const ORIGIN = "chrome-extension://abc/";

function eventWith(filename: string, value = "boom"): ErrorEvent {
	return {
		type: undefined,
		exception: {
			values: [
				{ type: "Error", value, stacktrace: { frames: [{ filename }] } },
			],
		},
	};
}

describe("shouldDropEvent", () => {
	test("keeps an error from the extension's own file", () => {
		expect(shouldDropEvent(eventWith(`${ORIGIN}background.js`), ORIGIN)).toBe(
			false,
		);
	});

	test("drops an error from a page or another extension", () => {
		expect(shouldDropEvent(eventWith("https://shop.com/app.js"), ORIGIN)).toBe(
			true,
		);
		expect(
			shouldDropEvent(eventWith("chrome-extension://other/x.js"), ORIGIN),
		).toBe(true);
	});

	test("drops the user's situation even from our own file", () => {
		const file = `${ORIGIN}content.js`;
		expect(
			shouldDropEvent(
				eventWith(file, "Extension context invalidated."),
				ORIGIN,
			),
		).toBe(true);
		expect(shouldDropEvent(eventWith(file, "Failed to fetch"), ORIGIN)).toBe(
			true,
		);
	});

	test("drops an event without a stack", () => {
		expect(shouldDropEvent({ type: undefined }, ORIGIN)).toBe(true);
	});
});

describe("scrubEvent", () => {
	test("removes the page address, the user and the breadcrumbs", () => {
		const scrubbed = scrubEvent({
			type: undefined,
			request: { url: "https://bank.com/account" },
			user: { ip_address: "1.2.3.4" },
			breadcrumbs: [{ message: "click" }],
		});
		expect(scrubbed.request).toBeUndefined();
		expect(scrubbed.user).toBeUndefined();
		expect(scrubbed.breadcrumbs).toEqual([]);
	});
});

describe("isOwnStack", () => {
	test("tells our stack from the page's", () => {
		expect(isOwnStack(`Error\n at ${ORIGIN}content.js:1`, ORIGIN)).toBe(true);
		expect(isOwnStack("Error\n at https://shop.com/a.js:1", ORIGIN)).toBe(
			false,
		);
		expect(isOwnStack(undefined, ORIGIN)).toBe(false);
	});
});

describe("whenAllowed", () => {
	test("sends only while the user allows it", async () => {
		expect(
			await whenAllowed(
				async () => true,
				() => "event",
			),
		).toBe("event");
		expect(
			await whenAllowed(
				async () => false,
				() => "event",
			),
		).toBeNull();
	});

	test("sends nothing when the choice cannot be read", async () => {
		const unreadable = () => Promise.reject(new Error("no storage"));
		expect(await whenAllowed(unreadable, () => "event")).toBeNull();
	});
});
