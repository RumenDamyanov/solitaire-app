# Contributing to solitaire-app

## Code of Conduct

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

Install Node.js 22.23.4+, 24.22.1+, or 26.12.1+, and Rust 1.90 or newer.

```bash
git clone https://github.com/RumenDamyanov/solitaire-app.git
cd solitaire-app
npm install
npm run tauri dev
```

The engine crate is [rumenx-solitaire](https://crates.io/crates/rumenx-solitaire) 0.1.0 from crates.io.

## Checks

```bash
npm run build
npm test
```

## Pull requests

Branch from `master`. Use a conventional commit message (`feat`, `fix`, `chore`, `docs`, `test`, or `ci`). Leave `.ai/` and `wiki/` untracked.
