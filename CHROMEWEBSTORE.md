# Chrome Web Store

Text to copy into the Chrome Developer Dashboard. Update it when permissions or data handling change.

## Single purpose

A user script manager for scripts that react to the user's face gestures and pulse, read from the camera by the SmartSpectra SDK.

## Permission justifications

### Host permission `*://*/*`

> Pleiades Spectra is a user script manager. The user installs scripts that react to face gestures, and each script declares the websites it runs on. These sites are not known when the extension is installed, so it needs access to all sites. The content script shows the on-page widget that asks the user a question and indicates when the camera is on. A script is installed only after the user reviews its code and websites and presses Install.

### `userScripts`

> Runs the scripts that the user installed, on the websites each script declares. This is the main function of the extension. The user has to allow user scripts in the browser, and can turn all scripts off with one switch in the popup.

### `storage`

> Saves the installed scripts and the user's settings (server address, video compression, switches) on this device.

### `offscreen`

> Reads camera frames in an offscreen document, because the service worker cannot use the camera. The camera runs only while an installed script needs it or while the user runs the camera check.

## Remote code

The extension loads no code from a server: everything it runs by itself is in the package. User scripts are added by the user and run through the `userScripts` API.

## Privacy

- Privacy policy: [PRIVACY.md](PRIVACY.md). The dashboard needs its public URL, so the file must be pushed to the public repository first.
- Camera video is sent to the Spectra server set in the extension settings.
- Crash reports and startup timings are sent to Sentry. The user can turn this off in the popup settings.

## Terms of use

Add this to the end of the store description:

> For users 18 and older. Not a medical tool. Do not use it to judge the emotions of people at work or in education. Terms of use: https://github.com/francyfox/PleiadesSpectra/blob/main/TERMS.md

## Notes for the reviewer

The extension needs the Spectra server to read gestures. Before submitting, add here either the steps to run it (see `README.md`) or the address of a test server.
