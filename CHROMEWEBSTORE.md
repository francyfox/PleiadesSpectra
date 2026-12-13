# Chrome Web Store

Text to copy into the Chrome Developer Dashboard. Update it when permissions or data handling change.

## Store listing

Category: Developer Tools.

### Short description (132 characters at most)

> Control web pages with your face: scripts react to a smile, a nod, a head tilt, blinks or your pulse. Needs a local server.

### Description

> Pleiades Spectra turns your camera into a remote control for web pages.
>
> Small JavaScript scripts decide what happens on a site when you smile, nod, shake or tilt your head, blink, or when your pulse is read. You choose which scripts to install.
>
> WHAT YOU CAN DO
> • Scroll a page by tilting your head
> • Answer a 1–5 rating form with a smile or a nod
> • Count your blinks
> • See your pulse, estimated from video, while you watch
> • Write your own scripts in JavaScript, with type definitions
>
> BEFORE YOU INSTALL
> The extension does not work on its own. You need:
> • a Spectra server, which you run on your computer with one Docker command
> • your own SmartSpectra API key from Presage Technologies
> • a camera and evenly lit face
> Setup guide: https://github.com/francyfox/PleiadesSpectra#readme
>
> HOW IT WORKS
> The camera picture goes from the extension to the Spectra server set in the settings, by default on your own computer. The server reads it with the Presage SmartSpectra SDK and returns gestures and signals to the script on the page.
>
> YOU STAY IN CONTROL
> • A script is installed only after you see its code and the sites it runs on
> • The camera runs only while a script or the camera check needs it
> • One switch turns all scripts off
> • Crash reports can be turned off in the settings
> Privacy policy: https://github.com/francyfox/PleiadesSpectra/blob/main/PRIVACY.md
>
> Open source: https://github.com/francyfox/PleiadesSpectra
>
> For users 18 and older. Not a medical tool. Do not use it to judge the emotions of people at work or in education. Terms of use: https://github.com/francyfox/PleiadesSpectra/blob/main/TERMS.md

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

## Notes for the reviewer

The extension needs the Spectra server to read gestures. Before submitting, add here either the steps to run it (see `README.md`) or the address of a test server.
