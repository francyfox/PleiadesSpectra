import { describe, expect, test } from "bun:test";
import { createSettingsGate } from "./settings-gate";

function deferred() {
	let resolve: () => void = () => {};
	const promise = new Promise<void>((done) => {
		resolve = done;
	});
	return { promise, resolve };
}

const nextTick = () => new Promise((done) => setTimeout(done, 0));

describe("createSettingsGate", () => {
	test("does not run a task before the settings are read", async () => {
		const loading = deferred();
		const gate = createSettingsGate(loading.promise);
		let ran = false;
		void gate.afterReady(() => {
			ran = true;
		});
		await nextTick();
		expect(ran).toBe(false);

		loading.resolve();
		await gate.ready;
		expect(ran).toBe(true);
	});

	test("returns the result of the task once the settings are read", async () => {
		const gate = createSettingsGate(Promise.resolve("saved"));
		expect(await gate.afterReady(() => "task result")).toBe("task result");
	});

	test("runs tasks in the order they were asked for", async () => {
		const loading = deferred();
		const gate = createSettingsGate(loading.promise);
		const order: string[] = [];
		void gate.afterReady(() => order.push("first"));
		void gate.afterReady(async () => order.push("second"));
		loading.resolve();
		await gate.afterReady(() => order.push("third"));
		expect(order).toEqual(["first", "second", "third"]);
	});

	test("still runs tasks when a read fails", async () => {
		const gate = createSettingsGate(
			Promise.reject(new Error("storage is down")),
		);
		expect(await gate.afterReady(() => "with defaults")).toBe("with defaults");
	});
});
