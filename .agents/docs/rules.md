# Rules

updated: 2026-12-28T18:50:00+07:00

The rules behind `AGENTS.md`. Read the section a change touches before touching it.

## Where a fact lives

| A change that lands… | updates |
| --- | --- |
| What the crate and the plugin exchange | `docs/wire-contract.md` |
| The crate's behavior or API | `docs/crate.md`, `docs/getting-started.md` for the setup, and the item's doc comment |
| The plugin's behavior or options | `plugin/README.md` and the option's doc comment |
| A decision and its rejected alternatives | `architecture.md` |
| A path, tool, or command | `shape.md` |
| A rule or a trap | this file |
| Purpose, users, principles, limits | `PRODUCT.md` |
| A user-visible change | the `[Unreleased]` section of `CHANGELOG.md` |
| Setup or contribution steps | `CONTRIBUTING.md` |
| A new or moved agent document | `index.md` |

## Dependencies

- A new dependency needs the owner's approval. A Rust dependency is declared in the manifest that uses it, with only the features used. The root package inherits nothing from `[workspace]` except the lints, because Dependabot then fails with "No Cargo.toml!".
- The crate's public API names types of `axum` only. Another crate's type there would tie users to its version.
- `plugin/package.json` writes plain version ranges, never `catalog:` or `workspace:`: npm publishes the file as it is, and a git install reads it outside the workspace.
- The plugin has no runtime dependencies. `vite` and `@tanstack/react-router` are peers; CI tests the oldest version each range accepts, so a new lower bound changes `ci-plugin.yml` too.
- `.github/dependabot.yml` opens one weekly pull request per ecosystem after a three day cooldown.

## Comments and names

- A comment carries what the code cannot: a why, a contract, a trap. It never restates the next line.
- A comment never cites a plan, a roadmap entry, a decision ID, or a doc file; it states the reason itself.
- Names say what a thing does, never which plan made it: branches, tests, functions, files, CI workflows, jobs, and steps, release and PR titles.
- The doc comment of each public item added after 0.1.0 ends with `Since v<x.y.z>.`: the release that will first ship it. A change to an existing item and a fix add none.

## Sample data

Every made-up value names people, places, and things from Dan Brown's novels (Robert Langdon, Sophie Neveu, the Louvre, CERN) or Harry Potter (Hermione Granger, Hogwarts, Gringotts, Diagon Alley). Never `John Doe`, `foo`/`bar`, `dummy`, or lorem ipsum.

- Addresses and hosts keep reserved names: `<first>.<last>@example.com`, `*.test`; never a real domain.
- IPs come from the documentation ranges (`192.0.2.0/24`, `2001:db8::/32`) or loopback.

## Traps

- The example and any git install use `plugin/dist`, which `prepare` builds on `bun install`. After editing `plugin/src`, run `bun run --cwd plugin build`, or the example runs the old plugin.
- `plugin/LICENSE` is copied from the root by `prepack` and git-ignored; npm ignores a symlink.
- `README.md`, `docs/getting-started.md`, and `docs/crate.md` are compiled: a `rust` block in them is a doctest (`GuideDoctests` in `src/lib.rs`), so the crate ships `docs/`.
- `README.md` stays short, because it is the crates.io page: what the library is, the install, one example, and links into `docs/`.
- The route reader in a build is a Vite server with no config file, so it sees only `tsconfig.json` paths and the `plugins` option. A `#/` alias resolves there from Vite 8.1.
- Vitest and Vite must run on Node.js: do not add `--bun` to a script.
