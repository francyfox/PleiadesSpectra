import type { PropsWithChildren } from "@kitajs/html";
import { classNames } from "./class-names";
import { CloseIcon } from "./close-icon";
import { IconButton } from "./icon-button";

/** `mousedown` on the dialog itself can only come from its backdrop: the panel covers the whole box. */
function closeEvents(onClose: string | undefined) {
	if (!onClose) return {};
	return {
		"x-on:mousedown.self.prevent": onClose,
		"x-on:modal-dismiss": onClose,
	};
}

/** Every dialog has an accessible name: the id of its visible title, or a text. */
type DialogName =
	| { "aria-labelledby": string; "aria-label"?: never }
	| { "aria-label": string; "aria-labelledby"?: never };

export type DialogProps = PropsWithChildren<
	JSX.HtmlTag &
		DialogName & {
			/** Name of the Alpine property or getter that says whether the dialog is open. */
			open: string;
			/** Handler for the close button in the corner, e.g. the name of an Alpine method. */
			onClose?: string;
			/** Title area; shares one row with the close button, so a long title wraps instead of running under it. */
			header?: JSX.Element;
		}
>;

/**
 * Native modal `<dialog>` over a dimmed backdrop. The page has to register the `x-modal` Alpine directive,
 * which calls `showModal()` and `close()` as `open` changes; the browser moves the focus in and back.
 * `onClose` also runs on Esc and when the backdrop is pressed. It listens to `mousedown`, not `click`, so
 * selecting text inside the dialog and releasing outside does not close it.
 */
export function Dialog({
	open,
	onClose,
	header,
	class: className,
	children,
	...attributes
}: DialogProps) {
	return (
		<dialog
			class={classNames("ui-dialog", className as string)}
			x-modal={open}
			{...closeEvents(onClose)}
			{...attributes}
		>
			<div class="ui-dialog__panel">
				<header class="ui-dialog__header">
					{header}
					<IconButton
						label="Close"
						class="ui-dialog__close"
						x-on:click={onClose}
					>
						<CloseIcon />
					</IconButton>
				</header>
				{children}
			</div>
		</dialog>
	);
}
