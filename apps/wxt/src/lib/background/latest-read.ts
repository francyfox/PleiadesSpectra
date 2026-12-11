/**
 * Reads of one saved value where only the newest one counts: a read that was overtaken by a change applies nothing,
 * and resolves when the newer read has applied its value.
 */
export function createLatestRead<T>(
	read: () => Promise<T>,
	apply: (value: T) => void,
): () => Promise<void> {
	let latest: Promise<void> | null = null;
	return () => {
		const current: Promise<void> = read().then((value) => {
			if (current !== latest) return latest ?? undefined;
			apply(value);
		});
		latest = current;
		return current;
	};
}
