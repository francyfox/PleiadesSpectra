<p align="center">
  <img src="apps/wxt/public/icon/128.png" alt="Beta, the mascot of PleiadesSpectra" width="96" height="96">
</p>

<h1 align="center">PleiadesSpectra</h1>

<p align="center">
  <a href="https://github.com/francyfox/PleiadesSpectra/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/francyfox/PleiadesSpectra/ci.yml?branch=main&label=CI&style=flat-square"></a>
  <a href="https://github.com/francyfox/PleiadesSpectra/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/francyfox/PleiadesSpectra?style=flat-square"></a>
  <img alt="Presage SmartSpectra SDK Challenge" src="https://img.shields.io/badge/Presage%20SmartSpectra-SDK%20Challenge-7c3aed?style=flat-square">
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1.4-000000?style=flat-square&logo=bun&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="WXT" src="https://img.shields.io/badge/WXT-extension-67d55e?style=flat-square">
</p>

<p align="center">
  <b>Available in</b>
  <a href="https://chromewebstore.google.com/detail/pleiades-spectra/okbondmganldhfihknkopcgjfgckhiji"><img alt="Chrome" src="https://img.shields.io/badge/Chrome-Web%20Store-4285f4?style=flat-square&logo=googlechrome&logoColor=white"></a>
  <a href="https://github.com/francyfox/PleiadesSpectra/releases/latest"><img alt="Firefox: not working yet" src="https://img.shields.io/badge/Firefox-not%20working%20yet-9ca3af?style=flat-square&logo=firefoxbrowser&logoColor=white"></a>
</p>

<p align="center">
  <b>Right now only the Chrome version works.</b> The Firefox build is in the release too, but it has not been made to
  work yet.<br>
  Install it from the <a href="https://chromewebstore.google.com/detail/pleiades-spectra/okbondmganldhfihknkopcgjfgckhiji">Chrome Web Store</a>,
  then <a href="#1-run-the-server-and-the-demo">run the server</a>.
</p>

<p align="center">
  <a href="https://youtu.be/02Xjs8ajzVY">
    <img alt="Watch the PleiadesSpectra demo video on YouTube" src="https://img.youtube.com/vi/02Xjs8ajzVY/maxresdefault.jpg" width="640">
  </a>
  <br>
  <a href="https://youtu.be/02Xjs8ajzVY">▶ Watch the demo video</a>
</p>

A browser extension that turns your camera into a remote control for any web page. Entry for the Presage
SmartSpectra SDK Challenge. Small JavaScript **scripts** decide what a smile, a nod, a lean of the head, a pulse or a
breath does on a site; the SmartSpectra SDK runs in a small **local server**, because it has no browser version.

```
camera → extension → ws://localhost:3001 → server (SmartSpectra SDK) → gestures and signals → script on the page
```

- `apps/wxt`: the browser extension (WXT, Chrome and Firefox).
- `apps/server`: the local server (Elysia on Bun) that hosts the SDK session. API docs at <http://localhost:3001/docs>.
- `apps/demo`: demo pages to try the example scripts on (a blog, a black sleep screen).
- `packages/reactions`: the script API. `example/scripts`: ready scripts.

## What the extension asks for

| Permission | Why |
| --- | --- |
| Access to all websites (`*://*/*`) | A script names the sites it runs on, and they are not known when the extension is installed. The widget that asks you a question is shown on the page. |
| `userScripts` | Runs the scripts you installed. You also have to turn on **Allow User Scripts** yourself. |
| `storage` | Keeps your scripts and settings in this browser. |
| `offscreen` | Reads the camera in a hidden extension page while a script or the camera check needs it. |
| Camera | The browser asks you separately. The picture goes to the Spectra server set in the popup settings. |

The published build also sends crash reports to Sentry; the **Send crash reports** switch turns this off. Details:
[PRIVACY.md](PRIVACY.md).

## You need

- A SmartSpectra API key from <https://physiology.presagetech.com/auth/register>.
- Chrome and a camera (the Firefox version does not work yet). Evenly lit face, sitting still: the pulse needs about 12 s of a steady picture. The extension shrinks the picture for the SDK when you sit close to the camera, so you do not have to move away.
- `ffmpeg` on the machine that runs the server: it decodes the video the extension compresses (VP9 by default, also AV1
  and H.264). The Docker image has it; to install it yourself see [Option C](#option-c-bun).
- For options B and C below, put the key in `apps/server/.env.local`:

```sh
SMARTSPECTRA_API_KEY=your-key
```

## 1. Run the server and the demo

### Option A: one Docker command (the easiest)

First get your API key in the [Presage developer portal](https://physiology.presagetech.com/auth/register). Then run
the server, with your key in place of `your-key`:

```sh
docker run --rm -p 127.0.0.1:3001:3001 -e SMARTSPECTRA_API_KEY=your-key \
  ghcr.io/francyfox/pleiadesspectra-server
```

You need only Docker, nothing to clone or install. The image is published with each release, for x86-64. By running it
you accept the [terms of use](TERMS.md).

### Option B: Docker Compose

```sh
docker compose up --build
```

The server is on `127.0.0.1:3001`, the demo on `127.0.0.1:4010` (change them with `SERVER_PORT` and `DEMO_PORT`).
The ports are published on this machine only. The key is read from `apps/server/.env.local` when the container starts
and is never copied into an image. The image needs glibc (the SDK's native library does), so it is built on
`oven/bun` and installs `mesa-vulkan-drivers`, a software Vulkan that the expression model needs when there is no GPU.
Tested on Linux x64 only (the SDK also ships a Linux arm64 build, not tried).

### Option C: Bun

Install `ffmpeg` first:

```sh
sudo apt install ffmpeg         # Debian, Ubuntu
sudo pacman -S ffmpeg           # Arch, Manjaro
sudo dnf install ffmpeg         # Fedora
brew install ffmpeg             # macOS
winget install ffmpeg           # Windows
```

Without it, choose **Off** under Video compression in the popup settings (the gear). This sends raw video, which only
works well with a server on the same computer. VP9 and AV1 read the pulse like raw video does; H.264 was about 20% off
in our test.

```sh
bun install
bun run dev          # server (3001), demo (4010) and the extension in a dev browser
```

Without Docker in production mode: `bun run build`, then `cd apps/server/dist && bun install --production && bun index.js`
(the SDK is not in the bundle, it loads a native library).

### Option D: the built server from a release

No need to clone the repository: take `spectra-<version>-server.zip` from the
[latest release](https://github.com/francyfox/PleiadesSpectra/releases/latest) and unpack it. You need
[Bun](https://bun.sh) and `ffmpeg`. In the unpacked folder put your key into `.env`, then:

```sh
bun install --production
bun index.js
```

## 2. Load the extension

Chrome: install [Pleiades Spectra from the Chrome Web Store](https://chromewebstore.google.com/detail/pleiades-spectra/okbondmganldhfihknkopcgjfgckhiji),
then open the extension's **Details** and turn on **Allow User Scripts** (the extension runs your scripts through the
browser's user scripts API).

To load it yourself instead, build it:

```sh
bun run --cwd apps/wxt build            # Firefox: build:firefox
```

Or take a ready zip from the [latest release](https://github.com/francyfox/PleiadesSpectra/releases/latest) instead of building.

Chrome: open `chrome://extensions`, turn on Developer mode, press **Load unpacked** and choose
`apps/wxt/.output/chrome-mv3` (a release zip: unpack it first). Turn on **Allow User Scripts** the same way. `bun run dev`
does the loading for you in a separate dev browser.

Firefox: **does not work yet**, use Chrome. The build exists (`build:firefox`, and a zip in the release) and Firefox 140 or
newer loads it as a temporary add-on (`about:debugging#/runtime/this-firefox` → **Load Temporary Add-on**), but running
scripts there has not been checked. An unsigned add-on cannot be installed for good in the regular Firefox.

Open the popup: it shows the server status, a camera preview with its frame rate (the SDK needs 25 fps or more),
the face mask that the SDK found, and the **Spectra check**.

## 3. Make a script

A script is one plain `.js` file with a header and a chain. No imports, no build step.

```js
// ==Reaction==
// @name      Scroll by tilt
// @match     *://*/*
// @camera    always
// @gestures  tilt-down, tilt-up
// ==/Reaction==

reaction("scroll")
  .cooldown(400)
  .onGesture("tilt-down", () => scrollBy({ top: 400, behavior: "smooth" }))
  .onGesture("tilt-up", () => scrollBy({ top: -400, behavior: "smooth" }));
```

- **Install:** popup → **Scripts** → choose the file → read what it asks for → **Install**. Try the ready ones in
  `example/scripts` on the demo pages: `rate-our-service.js` (smile or nod to rate), `scroll-page.js` (head navigation),
  `heart-rate.js`.
- **Gestures:** `nod`, `shake`, `tilt-down`, `tilt-up`, `roll-left`, `roll-right`, `smile`, `confused`, `talking`.
  **Signals** (raw, declared in `@signals`): `blink`, `pose`, `expression`, `pulse`.
- **With an AI agent:** popup → **Connect to AI**, then ask the agent to write a script for a site. The agent can only
  *propose* it: you see the code, the sites and what it reads from your face, and press Install yourself. Give the
  agent `packages/reactions/prompt.md` and `packages/reactions/reactions.d.ts` (types for `// @ts-check`). Both files are
  also on the CDN: [`reactions.d.ts`](https://cdn.jsdelivr.net/gh/francyfox/PleiadesSpectra/packages/reactions/reactions.d.ts); pin a version by writing `PleiadesSpectra@v0.1.2` in the URL.
- **Full guide:** [`docs/usage.md`](docs/usage.md).

## Consent and data handling

Full privacy policy: [PRIVACY.md](PRIVACY.md). Terms of use: [TERMS.md](TERMS.md). For adults (18+) only.

- The camera is off until a script you installed needs it; a red dot and Beta, the mascot, show whenever it runs, and
  one click pauses it.
- Video goes only to the Spectra server, by default the one on your own machine; it is processed in memory and never
  saved. The popup can point the extension at another server (`https`, or `http` for this computer), and then the video is sent there. A build
  takes its default address from `WXT_SERVER_URL`.
- If the extension itself crashes, the published build sends the error text and its stack in the extension's own
  code to Sentry, with the time the camera and the first pulse took to start (no page address, no video, no breadcrumbs; website and other extensions' errors are dropped). A build
  without `WXT_SENTRY_DSN`, like a local one, sends nothing. The “Send crash reports” switch in the popup settings turns it off.
- SDK telemetry is off by default (`SMARTSPECTRA_TELEMETRY`); the SDK still contacts Presage to check the API key.
- Scripts get only the gestures and signals they declare. Scripts are page code: install only ones you trust.
- Not a medical tool. The pulse is a rough estimate from video.

## Development

```sh
bun run build         # turbo: server, demo, extension
bun run check-types
bun run lint          # Biome; lint:fix writes the fixes
bun run e2e           # Playwright in a real Chrome (google-chrome-stable, or set CHROME_PATH)
```

Aliases: in `apps/wxt` `@/…` is `apps/wxt/src`; in `apps/server` `#lib/…` and `#modules/…` are under `src/`.
Workspace packages are imported by name (`@repo/…`).

## License

[Unlicense](LICENSE): public domain. This covers the code of this project; the SmartSpectra SDK has its own terms.
