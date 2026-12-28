# Contributing Guide

For anything larger than a small fix, please open an issue first, so we can agree on the change before you spend time on it.

## Quick start

You need [Rust](https://www.rust-lang.org/tools/install) (rustup installs the version in `rust-toolchain.toml`), [Node.js](https://nodejs.org) 22.12 or later, [Bun](https://bun.sh) 1.5, [just](https://just.systems), and [rumdl](https://github.com/rvben/rumdl) 0.3.10 for Markdown (`cargo install rumdl --version 0.3.10 --locked`). Bun only installs the dependencies; Vite and the tests run on Node.js.

```sh
bun install
just example-dev   # the example app on http://127.0.0.1:3000, with hot reload
just verify        # every check
```

Type `just` to list every task.

The crate is at the root (`src/`), the Vite plugin in `plugin/`, and an app that uses both in `examples/basic/`. `bun install` builds the plugin; after you change it, run `bun run --cwd plugin build` so the example sees the change.

## Pull requests

- Work on a branch, never on `main`.
- Run `just verify`. If you changed the crate, also run `just msrv`, which builds it with the oldest supported Rust.
- Add or update tests for the behavior you change.
- The crate and the plugin talk through [the wire contract](docs/wire-contract.md). A change to it lands in both, and in that page, in one commit.
- Update the docs the change touches, and add an entry under `[Unreleased]` in `CHANGELOG.md` for anything a user would notice.
- Write commit messages as `type(scope): what changed`, for example `fix(plugin): close the route reader when a route fails to load`.

Contributions are licensed under the [MIT license](LICENSE), like the rest of the project.

Report a security problem privately, as [SECURITY.md](.github/SECURITY.md) describes, never in a public issue.

AI agents follow `AGENTS.md` and the documents in `.agents/docs/`.
