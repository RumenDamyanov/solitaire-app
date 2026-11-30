# solitaire-app

solitaire-app is a desktop Klondike solitaire program for macOS, Windows, and Linux. Deal a game, move cards, draw from the stock, and undo. The rules run inside the app.

## How to play

- [How to play](https://github.com/RumenDamyanov/solitaire-app/wiki/How-to-play)
- [Install on macOS](https://github.com/RumenDamyanov/solitaire-app/wiki/Install-on-macOS)
- [Install on Windows](https://github.com/RumenDamyanov/solitaire-app/wiki/Install-on-Windows)
- [Install on Linux](https://github.com/RumenDamyanov/solitaire-app/wiki/Install-on-Linux)
- [Check a download](https://github.com/RumenDamyanov/solitaire-app/wiki/Check-a-download)

## Engine

The window calls [rumenx-solitaire](https://crates.io/crates/rumenx-solitaire) 0.1.0 in-process. That release is Klondike, draw one card. The sources are in [rust-solitaire](https://github.com/RumenDamyanov/rust-solitaire).

## Project documents

- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)
- [License](LICENSE.md)

The card faces in `public/assets/cards/` are original SVG art and use the same MIT license.

## Development

Building needs Node.js 22.23.4+, 24.22.1+, or 26.12.1+, Rust 1.90 or newer, and the system libraries [Tauri documents for your platform](https://v2.tauri.app/start/prerequisites/).

```bash
npm install
npm run tauri dev
```

The window uses a Vite server on port 1430. chess-app uses port 1420, so the two can run at the same time. Platform build notes are in the wiki: [macOS](https://github.com/RumenDamyanov/solitaire-app/wiki/Build-on-macOS), [Windows](https://github.com/RumenDamyanov/solitaire-app/wiki/Build-on-Windows), and [Linux](https://github.com/RumenDamyanov/solitaire-app/wiki/Build-on-Linux).

On this Mac, `script/install-macos.sh` builds the app and copies it to `/Applications`. The copy is ad-hoc signed. The first open uses Control-click, then Open.

### Tests

```bash
npm run build
npm test
```

`npm run build` typechecks the window and produces the frontend bundle. `npm test` runs the window tests and the Rust tests. GitHub Actions runs both on every push to `master` and on every pull request. The Rust tests download `rumenx-solitaire` 0.1.0 from crates.io.

### Releases

Pushing a tag `vX.Y.Z`, or a pre-release such as `v0.0.1-beta.1`, runs the release workflow. It builds bundles for macOS (Apple silicon and Intel), Windows, and Linux, then publishes one GitHub release with `SHA256SUMS` and a keyless [cosign](https://docs.sigstore.dev/cosign/signing/overview/) signature.

These bundles are not signed with an Apple Developer ID and are not Authenticode-signed. macOS Gatekeeper and Windows SmartScreen will warn. The macOS app is ad-hoc signed so a download is not reported as damaged. The check a player should run is [Check a download](https://github.com/RumenDamyanov/solitaire-app/wiki/Check-a-download).

Before tagging, set the same version in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`, and add the entry to [CHANGELOG.md](CHANGELOG.md). `v0.1.0` waits until an installed Mac build has finished a Klondike deal with no dev server running.
