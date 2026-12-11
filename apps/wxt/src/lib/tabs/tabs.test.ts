import { describe, expect, test } from "bun:test";
import { tabIndexAfterKey } from "./tabs.utils";

describe("tabIndexAfterKey", () => {
	test("arrows move to the neighbour and wrap around", () => {
		expect(tabIndexAfterKey("ArrowRight", 0, 3)).toBe(1);
		expect(tabIndexAfterKey("ArrowRight", 2, 3)).toBe(0);
		expect(tabIndexAfterKey("ArrowLeft", 0, 3)).toBe(2);
	});

	test("Home and End jump to the ends", () => {
		expect(tabIndexAfterKey("Home", 2, 3)).toBe(0);
		expect(tabIndexAfterKey("End", 0, 3)).toBe(2);
	});

	test("other keys are left to the browser", () => {
		expect(tabIndexAfterKey("Tab", 0, 3)).toBeNull();
		expect(tabIndexAfterKey("ArrowDown", 0, 3)).toBeNull();
	});
});
