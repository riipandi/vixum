<!--
Thanks for contributing. Keep the title in the commit style: `type(scope): what changed`,
for example `fix(crate): match an optional param before a static segment`.
Delete any section that does not apply.
-->

## What and why

<!-- What this changes, and the problem it solves. One short paragraph is enough. -->

Closes #

## Type of change

- [ ] 🐛 Bug fix (behavior that was wrong is now right)
- [ ] ✨ Feature (new behavior)
- [ ] 💥 Breaking change (a public API, an option, or the wire contract changes shape)
- [ ] ♻️ Refactor or performance (no change in behavior)
- [ ] 📚 Docs, tooling, or CI

## How it was tested

<!--
The commands you ran and what they reported, and what you checked by hand.
For a bug fix, the test that failed before the change and passes after it.
-->

- [ ] `just verify`
- [ ] Checked by hand:

## Breaking changes and migration

<!-- What a user of either package has to change. Write "None" if nothing. -->

## Checklist

- [ ] The branch is up to date with `main`, and the commits follow `type(scope): what changed`.
- [ ] Tests cover the new or fixed behavior.
- [ ] A change to the wire contract lands in the crate, the plugin, and `docs/wire-contract.md` together.
- [ ] Docs the change touches are updated (`README.md`, `plugin/README.md`, `docs/`).
- [ ] `CHANGELOG.md` has an entry under `[Unreleased]` for a user-visible change.
- [ ] No secrets, credentials, or personal data in the diff.
