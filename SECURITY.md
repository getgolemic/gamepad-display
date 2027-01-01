# Security

## Reporting a problem

If you find a security problem in Gamepad Display, please **don't open a public issue**.
Report it privately instead: on this repository, go to **Security → Report a vulnerability**
(GitHub's private vulnerability reporting), or message me on Discord.

Please include what you found, how to reproduce it and which version you use (bottom left of the
app, or the file's Properties → Details). I'll answer as soon as I can and credit you in the
release notes if you want.

## Supported versions

Only the latest release gets security fixes. Update from the app (installer version) or download
the latest release.

## How the app protects you

- Its local server only listens on `127.0.0.1:7531` and only answers requests addressed to
  `127.0.0.1:7531` or `localhost:7531`.
- Websites open in your browser can't change your settings, quit the app or start an update:
  every change must come from the app's own pages.
- Skin and theme files can't be read from outside their folders.
- Windows system DLLs are only loaded from System32; `SDL3.dll` only from the app's own folder.
- Updates are only downloaded when you click **Update now**, only from this project's GitHub
  releases over HTTPS, and only installed if the file matches the SHA-256 fingerprint GitHub lists.
- The app sends no personal data. The only thing it asks the internet for is the latest version
  number, and only if you turned the update check on.
