# PR title and body

Written from the actual diff and commits (`git log origin/<default>..HEAD`, `git diff origin/<default>...HEAD --stat`), never from the plan's intent alone. English, plain words (`clarity` skill). Keep what a reviewer needs to judge and merge the change; the diff shows the rest.

## Title

Imperative, under about 70 characters, conventional prefix when one change dominates: `fix(plugin): read titles from pathless parents`.

## Body

```markdown
## Summary

- <what changed and why, one to three bullets>

## Changes

- **<area>:** <the change that matters to a reviewer>
- **<area>:** <…>

## Testing

- `just verify`: <result, with the test counts>. `just msrv`: <result>.
- Live check: <what was checked in the example, in which mode>, or "none: <reason>".

## Heads-up

- <an action the merger must take: merge #18 first; run `bun install` before trying it>

## Notes

- <context: a recorded decision and where it is recorded; a known limit>

Closes #<n>

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

Drop `## Heads-up` and `## Notes` when empty. The last line is the PR trailer from the session's attribution reminder.

## What goes where

- **Testing** says what ran and its result, and a pre-existing failure verified on the default branch: "the Node 22 leg fails on `main` too, unrelated".
- **Heads-up** is actions: merge order for stacked branches, a new dependency the owner must know, a change to the wire contract, which needs both packages at the same version.
- **Notes** is context: a behavior decision (name its `architecture.md` record), a new rule, a limit left on purpose.

## Example

```markdown
## Summary

- A param route's title now comes from its nearest titled parent when a pathless layout sits between them.

## Changes

- **plugin:** `readRoutes` walks pathless parents, with a fixture route that has one.
- **Docs:** `plugin/README.md`, `CHANGELOG.md`.

## Testing

- `just verify`: 21 crate tests, 8 plugin tests, and 10 example checks passed.
- Live check: the example in development, `/vaults/713`.
```
