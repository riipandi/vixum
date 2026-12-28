# Shape

updated: 2026-12-28T18:50:00+07:00

The repository's shape: the layout, the toolchain, and the commands.

## Layout

| Path | Role |
| --- | --- |
| `Cargo.toml`, `src/` | The crate `vixum` (crates.io), and the Cargo workspace root. `lib.rs` is `Vixum` and the request split, `shell.rs` the document and the manifest's entry tags, `page.rs` a page's head, `routes.rs` the route table and matching, `dev.rs` the Vite dev server client. |
| `plugin/` | The npm package `vite-plugin-vixum`: `src/index.ts`, tests in `tests/` over `tests/fixture/`. `dist/` is built by `prepare` and git-ignored. |
| `examples/basic/` | An axum, React, and TanStack Router app on both packages; `tests/example.test.ts` checks it in both modes. |
| `package.json`, `bun.lock` | The private Bun workspace root (`plugin`, `examples/basic`) with oxfmt and oxlint. |
| `docs/` | `getting-started.md` (the setup), `crate.md` (the API, matching, and limits), `wire-contract.md` (what the crate and the plugin exchange). |
| `README.md`, `plugin/README.md` | The project's and the crate's README, and the npm package's. |
| `.agents/`, `.claude/` | Agent docs and skills; Claude Code settings, the format hook, and subagents. |

## Toolchain

- Rust `1.101.0` for development (`rust-toolchain.toml`); the crate supports `rust-version` in `Cargo.toml`, 1.88, because it uses `let` chains.
- Bun `1.5.0` (`packageManager`) installs dependencies. Vite and Vitest run on Node.js.
- `tsrs` type-checks and builds the plugin; oxfmt and oxlint cover `plugin/` and `examples/`; rumdl 0.3.10 covers Markdown.
- `.claude/hooks/format.sh` formats each file Claude Code edits. It needs `jq`.

## Commands

| Recipe | Runs |
| --- | --- |
| `just verify` | Every gate below except `msrv` and `publish-check` |
| `just format`, `just format-check` | rustfmt, rumdl, oxfmt |
| `just lint` | clippy with warnings as errors, rumdl, oxlint |
| `just typecheck` | `tsrs` in the plugin and the example (which builds first, for the generated route tree) |
| `just test-crate` | The crate's tests and the Rust examples of `README.md` and `docs/` as doctests |
| `just test-plugin` | The plugin's tests against a real Vite |
| `just example-test` | The example over HTTP, in development and from a build |
| `just doc` | The crate's docs, warnings as errors |
| `just check-version` | One version in `Cargo.toml` and `plugin/package.json` |
| `just msrv` | The crate with its `rust-version` toolchain (rustup installs it) |
| `just publish-check` | A dry run of both registries; needs a clean tree |
| `just publish-crate` | Publishes the crate to crates.io, after a confirmation; needs a clean tree |
| `just publish-plugin` | Publishes the plugin to npm, after a confirmation; the owner runs it |
| `just example-dev`, `just example-start` | The example on `http://127.0.0.1:3000` |

## CI

`ci-rust.yml` (gate and oldest Rust), `ci-plugin.yml` (lint, tests on Node.js 22.12 and 26, tests with the oldest peers), `ci-example.yml` (both packages together), and `ci-markdown.yml` run on their paths. `ci-gate.yml` (job `All checks passed`) runs on every pull request and waits for the others; it is the one check a ruleset on `main` can require, so a rename changes both.
