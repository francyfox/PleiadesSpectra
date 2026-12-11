interface ImportMetaEnv {
	/** The port of the demo app (`apps/demo`), set at build time from `DEMO_PORT`. */
	readonly WXT_DEMO_PORT?: string;
	/** The Sentry key of the published build; without it no error leaves the browser. */
	readonly WXT_SENTRY_DSN?: string;
	/** The server address a fresh install uses; the popup can change it. */
	readonly WXT_SERVER_URL?: string;
}
