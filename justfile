#!/usr/bin/env -S just --justfile

[private]
default:
    @just --list --unsorted

# ---- Quality -----------------------------------------------------------------

[doc('Format all sources')]
[group('quality')]
format:
    @cargo fmt --all
    @rumdl fmt --silent .
    @bun run --silent format

[doc('Check formatting')]
[group('quality')]
format-check:
    @cargo fmt --all --check
    @rumdl fmt --check --quiet .
    @bun run --silent format:check

[doc('Lint with clippy, rumdl, and oxlint')]
[group('quality')]
lint:
    @cargo clippy --workspace --all-targets --locked -- -D warnings
    @rumdl check --quiet .
    @bun run --silent lint

[doc('Type-check the plugin and the example')]
[group('quality')]
typecheck:
    @bun run --silent --cwd plugin typecheck
    @bun run --silent --cwd examples/basic typecheck

[doc('Run the crate tests and its README examples')]
[group('quality')]
test-crate *args:
    @cargo test --workspace --locked {{ args }}

[doc('Run the plugin tests against a real Vite')]
[group('quality')]
test-plugin *args:
    @bun run --silent --cwd plugin test {{ args }}

[doc('Build the crate docs, warnings as errors')]
[group('quality')]
doc:
    @RUSTDOCFLAGS="-D warnings" cargo doc --package vixum --no-deps --locked

[doc('Build the crate with the oldest Rust it supports')]
[group('quality')]
msrv:
    @msrv=$(sed -n 's/^rust-version = "\(.*\)"/\1/p' Cargo.toml); rustup toolchain install "$msrv" --profile minimal --no-self-update && cargo "+$msrv" check --package vixum --locked

[doc('Fail when the crate and the npm package have different versions')]
[group('quality')]
check-version:
    @crate=$(sed -n 's/^version = "\(.*\)"/\1/p' Cargo.toml); npm=$(sed -n 's/^    "version": "\(.*\)",/\1/p' plugin/package.json); [ -n "$crate" ] && [ "$crate" = "$npm" ] || { echo "Cargo.toml has '$crate', plugin/package.json has '$npm'" >&2; exit 1; }

[doc('Run all quality gates')]
[group('quality')]
verify: check-version format-check lint typecheck test-crate test-plugin example-test doc

# ---- Example -----------------------------------------------------------------

[doc('Run the example with hot reload on http://127.0.0.1:3000')]
[group('example')]
[no-exit-message]
example-dev:
    #!/usr/bin/env bash
    set -euo pipefail
    cargo build --package example-basic
    trap 'kill $(jobs -p) 2>/dev/null' EXIT
    bun run --cwd examples/basic dev &
    VITE_DEV_SERVER=http://127.0.0.1:5173 cargo run --quiet --package example-basic

[doc('Build the example and serve the build on http://127.0.0.1:3000')]
[group('example')]
[no-exit-message]
example-start:
    @bun run --cwd examples/basic build
    @cargo run --release --package example-basic

[doc('Check the example over HTTP, in development and from a build')]
[group('example')]
example-test *args:
    @bun run --silent --cwd examples/basic test {{ args }}

# ---- Release -----------------------------------------------------------------

[doc('Check both packages as a registry would get them, without publishing')]
[group('release')]
publish-check: check-version
    @cargo publish --package vixum --dry-run --locked
    @cd plugin && bun publish --dry-run

[confirm('Publish vixum to crates.io? A version cannot be published twice. (y/N)')]
[doc('Publish the crate to crates.io; needs a clean tree')]
[group('release')]
[no-exit-message]
publish-crate: check-version
    @cargo publish --package vixum --locked

[confirm('Publish vite-plugin-vixum to npm? A version cannot be published twice. (y/N)')]
[doc('Publish the plugin to npm; npm asks for approval in the browser')]
[group('release')]
[no-exit-message]
publish-plugin: check-version
    @cd plugin && bun publish
