import { Alpine } from "../alpine";
import { syncModal } from "./modal.utils";

/** Sent when the browser closed the dialog by itself (Esc, back gesture) while the data still says it is open. */
const DISMISS_EVENT = "modal-dismiss";

/**
 * `x-modal="isOpen"` on a `<dialog>`: the data decides whether it is open. When the user closes it with Esc,
 * `modal-dismiss` asks the data to follow; if the data stays open (the next item of a queue), it opens again.
 */
export function registerModalDirective(): void {
	Alpine.directive(
		"modal",
		(el, { expression }, { effect, evaluateLater, cleanup }) => {
			const dialog = el as HTMLDialogElement;
			const readOpen = evaluateLater(expression);
			const whenRead = (use: (isOpen: boolean) => void) =>
				readOpen((value) => use(Boolean(value)));
			const sync = () => whenRead((isOpen) => syncModal(dialog, isOpen));
			const dismiss = () =>
				whenRead((isOpen) => {
					if (dialog.open || !isOpen) return;
					dialog.dispatchEvent(new CustomEvent(DISMISS_EVENT));
					Alpine.nextTick(sync);
				});

			dialog.addEventListener("close", dismiss);
			effect(sync);
			cleanup(() => dialog.removeEventListener("close", dismiss));
		},
	);
}
