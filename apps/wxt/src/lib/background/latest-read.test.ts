import { expect, test } from "bun:test";
import { createLatestRead } from "./latest-read";

function controlledReads() {
	const pending: ((value: string) => void)[] = [];
	const read = () =>
		new Promise<string>((resolve) => {
			pending.push(resolve);
		});
	return { read, pending };
}

test("an old read that ends last does not replace the newer value", async () => {
	const { read, pending } = controlledReads();
	let saved = "default";
	const refresh = createLatestRead(read, (value) => {
		saved = value;
	});
	const first = refresh();
	const second = refresh();

	pending[1]?.("new");
	await second;
	pending[0]?.("old");
	await first;

	expect(saved).toBe("new");
});

test("an overtaken read ends only after the newer value is applied", async () => {
	const { read, pending } = controlledReads();
	let saved = "default";
	const refresh = createLatestRead(read, (value) => {
		saved = value;
	});
	const first = refresh();
	void refresh();

	pending[0]?.("old");
	setTimeout(() => pending[1]?.("new"), 0);
	await first;

	expect(saved).toBe("new");
});
