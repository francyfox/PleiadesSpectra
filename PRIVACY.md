# Privacy Policy: Pleiades Spectra

What the camera sees, where it goes and what you control. Short and complete.

## Camera and consent

- The camera is off until a script you installed needs it. It turns on while a script asks you a question, or, for a script with a constant camera, while a page that script works on is open and in front.
- Installing a script with a constant camera is your consent. The install window says so and lists the sites, the gestures and the measurements the script uses.
- While the camera works, Beta stands on the page with a red dot and the name of the script. One click on the dot, or the button in the popup, pauses it. You can always answer with the mouse instead.

## Your video

- The picture goes only to the Spectra server whose address is shown in the popup settings. Usually that is the program on your own computer (localhost), but a build can come with a remote address, and you can enter another one, so use only a server you trust. The Spectra server of this project processes the picture in memory and never saves it.
- Scripts never get the picture or the face points. They get gestures such as "smile" or "nod" and, only if they asked for them when you installed them, measurements: blinks, head position, expression, pulse.

## What leaves your computer

- The SmartSpectra SDK contacts Presage only to check the API key. Its telemetry is off unless you turn it on.
- If the extension itself breaks, it sends a crash report to Sentry: the error text and the place in the extension's own code, the extension version, and how many seconds the camera and the first pulse took to start. Never the camera picture, the page address, what you read, or errors of websites and other extensions. Like any server, Sentry sees your IP address when it receives a report. You can turn this off with "Send crash reports" in the popup settings.
- A script runs inside the websites listed in the install window and can pass what it receives on, like any script on a page. Install only scripts you trust.

## Deleting

- There is no video or account to delete. Turn a script off or remove it in one click on the Scripts page. Removing the extension removes its settings.

## Not a medical tool

- The pulse is a rough estimate from video. It does not diagnose, treat or judge your health, and scripts must not do that either. Blink detection is experimental.
