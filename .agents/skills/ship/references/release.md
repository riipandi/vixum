# Release

A release puts the crate on crates.io and the plugin on npm at the same version, with one changelog section, one tag, and one GitHub Release.

## Version

`version` in `Cargo.toml` and in `plugin/package.json` are always equal (`just check-version`). The bump comes from `## [Unreleased]` in `CHANGELOG.md`:

| `[Unreleased]` holds | Bump | Example |
| --- | --- | --- |
| Any `### Added`, `### Changed`, `### Removed`, or `### Deprecated` entry | minor | 0.2.0 → 0.3.0 |
| Only `### Fixed` or `### Security` | patch | 0.3.0 → 0.3.1 |
| A breaking change after 1.0 | major | 1.4.2 → 2.0.0 |

Before 1.0 a breaking change is a minor bump, marked `**Breaking (<crate or npm package>)**:` at the start of its entry. The owner's `patch`, `minor`, or `major` wins. Both packages are released together, even when only one changed.

## No release when

- No commit since the last tag touches what a registry ships.
- The tag `vX.Y.Z` already exists (`git ls-remote --tags origin vX.Y.Z`): the work is already released; report it.
- The owner said `no-release`.

Say which reason applied.

## Prepare

1. **Branch.** From the updated default branch: `git switch -c release/vX.Y.Z`.
2. **Versions.** Set `version` in `Cargo.toml` and `plugin/package.json`, then `cargo check` and `bun install` to update both lockfiles.
3. **Changelog.** Under `## [Unreleased]`, insert `## [X.Y.Z] - YYYY-MM-DD` (today, from `date +%F`) with a one-sentence lead, and move the entries under it; leave `## [Unreleased]` empty above. At the bottom, `[Unreleased]` compares `vX.Y.Z...HEAD`, and a new `[X.Y.Z]` line compares `v<previous>...vX.Y.Z` (the first release links its tag). For 0.1.0 the section already exists: only its date is missing.
4. **Doc comments.** `git grep -n "Since vX.Y.Z"` lists what this release first ships; a line naming a skipped version is corrected.
5. **Gate and commit.** `just verify`, `just msrv`, `just publish-check`, then commit as `chore(release): X.Y.Z` with the trailer.
6. **PR and merge.** Push, open `chore(release): X.Y.Z` with a one-line body naming the PRs it releases, wait for CI, and merge (SKILL.md, steps 5 to 8).

## Publish, only on the owner's word

Each step is public and permanent: a version cannot be published twice, and a yanked one stays taken. From the merged default branch (`git switch <default> && git pull --ff-only`):

1. **crates.io.** `cargo publish --package vixum --locked`, or the owner runs `just publish-crate` in a terminal.
2. **npm.** The owner runs `just publish-plugin` in a terminal, because npm asks for a 2FA approval in the browser. It builds, and copies `LICENSE` in, through `prepare` and `prepack`.
3. **Tag.** `git tag vX.Y.Z && git push origin vX.Y.Z`. Never delete or move a pushed tag without asking the owner.
4. **GitHub Release.** Write the `## [X.Y.Z]` section's body to a file under `/tmp`, then `gh release create vX.Y.Z --title "vixum vX.Y.Z" --notes-file <file> --verify-tag`.
5. **Check.** The crates.io, docs.rs, npm, and release pages show the version, and `cargo add vixum` and `npm install vite-plugin-vixum` work in an empty project.
