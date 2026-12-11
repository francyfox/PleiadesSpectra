import type { PropsWithChildren } from "@kitajs/html";
import { classNames } from "./class-names";

export type TabsProps = PropsWithChildren<JSX.HtmlTag>;

export type TabProps = PropsWithChildren<
	JSX.HtmlButtonTag & { selected?: boolean }
>;

/**
 * The row of tabs. Which one is selected and what each one shows is the caller's job; give each tab an `id` and
 * `aria-controls` naming its `TabPanel`. The page has to register the `x-tabs` Alpine directive for the keyboard.
 */
export function Tabs({ class: className, children, ...attributes }: TabsProps) {
	return (
		<div
			class={classNames("ui-tabs", className as string)}
			role="tablist"
			x-tabs=""
			{...attributes}
		>
			{children}
		</div>
	);
}

/** For a runtime state bind `x-bind:aria-selected` instead of the static `selected`. */
export function Tab({
	selected = false,
	class: className,
	children,
	...attributes
}: TabProps) {
	return (
		<button
			type="button"
			role="tab"
			aria-selected={String(selected)}
			class={classNames("ui-tab", className as string)}
			{...attributes}
		>
			{children}
		</button>
	);
}

export type TabPanelProps = PropsWithChildren<
	JSX.HtmlTag & {
		id: string;
		/** Id of the tab that shows this panel. */
		"aria-labelledby"?: string;
	}
>;

/** What a tab shows. It can be focused, so the keyboard reaches a panel that has only text. */
export function TabPanel({ children, ...attributes }: TabPanelProps) {
	return (
		<div role="tabpanel" tabindex="0" {...attributes}>
			{children}
		</div>
	);
}
