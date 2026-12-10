import { describe, expect, test } from "bun:test";
import {
	DEFAULT_SERVER_URL,
	normalizeServerUrl,
	SERVER_URL_PATTERN,
	toStreamUrl,
} from "./server-address.utils";

describe("normalizeServerUrl", () => {
	test("an empty field means this computer", () => {
		expect(normalizeServerUrl("  ")).toBe(DEFAULT_SERVER_URL);
	});

	test("keeps the origin only and assumes https", () => {
		expect(normalizeServerUrl("spectra.example.com/ws")).toBe(
			"https://spectra.example.com",
		);
	});

	test("plain http is for this computer alone", () => {
		expect(normalizeServerUrl("http://127.0.0.1:4000/")).toBe(
			"http://127.0.0.1:4000",
		);
		expect(normalizeServerUrl("http://spectra.example.com")).toBeNull();
	});

	test("refuses other protocols and nonsense", () => {
		expect(normalizeServerUrl("ftp://host")).toBeNull();
		expect(normalizeServerUrl("http://")).toBeNull();
	});
});

describe("toStreamUrl", () => {
	test("turns the address into the socket address", () => {
		expect(toStreamUrl("http://localhost:3001")).toBe("ws://localhost:3001/ws");
		expect(toStreamUrl("https://a.example")).toBe("wss://a.example/ws");
	});
});

describe("SERVER_URL_PATTERN", () => {
	const matches = (text: string) =>
		new RegExp(`^(?:${SERVER_URL_PATTERN})$`, "v").test(text);

	test.each([
		"http://localhost:3001",
		"http://127.0.0.1:4000/",
		"http://[::1]:3001",
		"https://spectra.example.com",
		"spectra.example.com/ws",
		"localhost:3001",
	])("accepts %s", (text) => {
		expect(matches(text)).toBe(true);
		expect(normalizeServerUrl(text)).not.toBeNull();
	});

	test.each([
		"http://spectra.example.com",
		"http://localhost.example.com",
		"ftp://host",
		"http://",
		"two words",
	])("refuses %s", (text) => {
		expect(matches(text)).toBe(false);
	});
});
