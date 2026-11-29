#!/usr/bin/env bash
# Run Cargo, or a tool that runs Cargo, against the tagged engine.
# HTTPS works once rust-solitaire is public. Until then, fetch it over SSH.

set -euo pipefail

if ! git ls-remote https://github.com/RumenDamyanov/rust-solitaire.git refs/tags/v0.1.0 >/dev/null 2>&1; then
  export CARGO_NET_GIT_FETCH_WITH_CLI=true
  export GIT_CONFIG_COUNT=1
  export GIT_CONFIG_KEY_0=url.ssh://git@github.com/.insteadOf
  export GIT_CONFIG_VALUE_0=https://github.com/
fi

exec "$@"
