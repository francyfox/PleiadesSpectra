import { loadServerUrl } from "./popup-settings";

const PING_TIMEOUT_MS = 1500;

/** `/health` answers `ok` and does nothing else; `no-cors` is enough: any reply means the server is up. */
export async function isServerOnline(): Promise<boolean> {
	try {
		await fetch(`${await loadServerUrl()}/health`, {
			mode: "no-cors",
			signal: AbortSignal.timeout(PING_TIMEOUT_MS),
		});
		return true;
	} catch {
		return false;
	}
}
