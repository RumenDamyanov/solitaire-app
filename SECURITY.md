# Security Policy

## Reporting a Vulnerability

Please do not report security vulnerabilities through public GitHub issues.

Email [security@rumenx.com](mailto:security@rumenx.com) with a description, steps to reproduce, and the impact.

## Supported versions

| Version | Supported |
| --- | --- |
| 0.0.x | Yes |

## Transitive glib advisory

Linux builds of Tauri 2.11 pull `gtk` 0.18, which requires `glib` ^0.18. [RUSTSEC-2024-0429](https://rustsec.org/advisories/RUSTSEC-2024-0429) is fixed in `glib` 0.20, and `gtk` 0.18 cannot take that release. Tauri has not moved off `gtk` 0.18. The advisory is Linux-only. macOS and Windows builds do not use this crate.

Run `cargo audit` before tagging a release.
