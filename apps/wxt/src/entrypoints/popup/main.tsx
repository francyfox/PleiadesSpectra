import "@repo/ui/styles.css";
import "./style.css";

import { mount } from "@/lib/alpine";
import { registerPopupData } from "@/lib/popup-data";
import { startErrorReporting } from "@/lib/sentry/sentry";
import { App } from "./App";

const root = document.querySelector("#app");
if (!root) throw new Error("#app not found");
startErrorReporting();
registerPopupData();
mount(root, <App />);
