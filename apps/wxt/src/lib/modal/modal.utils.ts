/** Opens or closes the dialog to match `isOpen`; does nothing when it already does. */
export function syncModal(dialog: HTMLDialogElement, isOpen: boolean): void {
	if (isOpen === dialog.open) return;
	if (!isOpen) dialog.close();
	else if (dialog.isConnected) dialog.showModal();
}
