import { Alpine } from "../alpine";
import { tabIndexAfterKey } from "./tabs.utils";

function tabsOf(list: HTMLElement): HTMLElement[] {
	return Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
}

/** Roving tabindex: Tab stops only on the selected tab. */
function keepOneTabStop(list: HTMLElement): void {
	for (const tab of tabsOf(list))
		tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
}

/** Focuses the tab the key points at and clicks it, so the caller's own handler selects it. */
function moveByKey(list: HTMLElement, event: KeyboardEvent): void {
	if (event.altKey || event.ctrlKey || event.metaKey) return;
	const tabs = tabsOf(list);
	const current = tabs.indexOf(event.target as HTMLElement);
	if (current < 0) return;
	const next = tabIndexAfterKey(event.key, current, tabs.length);
	if (next === null) return;
	event.preventDefault();
	tabs[next]?.focus();
	tabs[next]?.click();
}

/** `x-tabs` on a tab list: arrow keys, Home and End move between tabs and select them. */
export function registerTabsDirective(): void {
	Alpine.directive("tabs", (el, _value, { cleanup }) => {
		const list = el as HTMLElement;
		const onKeydown = (event: KeyboardEvent) => moveByKey(list, event);
		const selection = new MutationObserver(() => keepOneTabStop(list));

		selection.observe(list, {
			subtree: true,
			attributeFilter: ["aria-selected"],
		});
		list.addEventListener("keydown", onKeydown);
		keepOneTabStop(list);

		cleanup(() => {
			selection.disconnect();
			list.removeEventListener("keydown", onKeydown);
		});
	});
}
