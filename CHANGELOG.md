# Changelog

One version covers the extension and the server: take both from the same release.

## 0.1.7 (2026-12-11)

### Added

- A ready server image, `ghcr.io/francyfox/pleiadesspectra-server` (x86-64): one `docker run` command with your API
  key starts the server, without cloning the repository.

## 0.1.6 (2026-12-11)

Update the extension and the server together.

### Added

- Video compression: VP9 (default), AV1, H.264 or off, with the pulse error of each shown in the list. Codecs the
  browser cannot encode are disabled. The server now needs `ffmpeg` (the Docker image has it).
- A server address setting, for a Spectra server on another machine (`https`, or `http` for this computer).
- A settings screen in the popup, behind the gear.
- Crash reports to Sentry, only from the extension's own code, with a **Send crash reports** switch to turn them off.
- A privacy policy, in the extension and in [PRIVACY.md](PRIVACY.md).
- Terms of use ([TERMS.md](TERMS.md)): for adults only, not for medical use or for judging emotions at work or school.
- The [Unlicense](LICENSE) license.
- The built server in the release: `spectra-<version>-server.zip`.

### Changed

- Dialogs and tabs work with the keyboard and screen readers: focus moves into a dialog and back, arrow keys switch
  tabs.
- The help text says where the camera picture really goes, now that the server can be remote.

### Fixed

- Right after the browser woke the extension up, it could act on default settings: send video to the default server or
  run scripts that were switched off.
- The frame rate badge in the popup had no text color of its own.

### Removed

- The development test page and an unused image are no longer in the extension package.
- The separate `localhost` permission, already covered by the access to all sites.

## 0.1.5 (2026-11-24)

- Pulse, shown by Beta on the page.
- WebSocket logs in the popup.
- Layout for tablets and phones, resizable chips and windows.

## 0.1.4 (2026-11-22)

- Marked the Firefox version as not working yet.

## 0.1.3 (2026-11-22)

- New icons.

## 0.1.2 (2026-11-22)

- A fix for the Firefox build.

## 0.1.1 (2026-11-22)

- Publishing to the stores removed from the release.
