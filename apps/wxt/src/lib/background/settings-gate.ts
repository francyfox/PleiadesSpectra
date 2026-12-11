export interface SettingsGate {
	/** Resolves once the saved settings are read; a failed read leaves the defaults in place. */
	ready: Promise<void>;
	/** Runs `task` only after the saved settings are read, so no camera or script acts on defaults. */
	afterReady<T>(task: () => T | Promise<T>): Promise<T>;
}

/** Wraps the loads of the saved settings; tasks run in the order they were asked for. */
export function createSettingsGate(loading: Promise<unknown>): SettingsGate {
	const ready = loading.then(
		() => undefined,
		() => undefined,
	);
	return {
		ready,
		afterReady: (task) => ready.then(task),
	};
}
