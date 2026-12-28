# Architecture

updated: 2026-12-28T18:50:00+07:00

The decisions and the reasoning behind them, so a settled one is not re-litigated. The layout lives in `shape.md`, the rules in `rules.md`.

## Decision records

### One repository holds the crate and the plugin

Context: the crate needs data only Vite has, and the plugin is useless without the crate. They meet in two endpoints and one file.

Decision (2026-12-28, owner): both live here, with one version and one changelog. The crate is `vixum`. The npm package is `vite-plugin-vixum`, because npm refuses `vixum` as too similar to `viem`; its export is still `vixum`.

Consequences:

- (positive) a change to the wire contract is one commit, and CI tests both halves together (`examples/basic`).
- (negative) a fix in one package releases the other unchanged.

Alternatives considered:

- A repository for the plugin alone — rejected: a contract change would span two repositories and two releases.

### The crate is at the root and the plugin in `plugin/`

Decision (2026-12-28, owner): no parent directory for one member each. The root `Cargo.toml` is the crate and the workspace; the root `package.json` is a private workspace.

Consequences:

- (positive) the root README is the crate's, and Cargo needs no path.
- (negative) the crate's `include` must keep the rest of the repository out of the package.

Alternatives considered:

- Two sibling directories — rejected: a third README and a root that holds nothing.
- Both packages at the root — rejected: `.rs` and `.ts` files would share `src/`, and both registries one README.

### TanStack Router only, with no pluggable route source

Decision (2026-12-28, owner): 0.1.0 supports TanStack Router, and the API does not abstract over routers.

Consequences:

- (positive) the route table comes from the router's own tree, and the matching in `src/routes.rs` follows one set of rules.
- (negative) an app on another router can only pass `null`, and gets no 404s or titles.

### The route table is read from the route tree through Vite

Decision: the plugin loads the generated route tree in Vite's SSR module graph and lists `router.routesByPath`. In a build it does so in a throwaway server without the app's config.

Consequences:

- (positive) the paths are exactly those the client can navigate to, and titles come from the same `staticData` the browser reads.
- (negative) route modules run in Node.js at build time, and one that needs a plugin to compile must get it through the `plugins` option.

### The HMR socket bypasses the server

Decision: the crate proxies HTTP only; the browser connects to Vite's own port for HMR.

Consequences:

- (positive) restarting the Rust server does not reload the page, and the crate needs no WebSocket support.
- (negative) Vite's address has to be reachable from the browser, and set in `server.hmr`.

### MIT license

Decision (2026-12-28, owner): MIT alone, in one `LICENSE` at the root. npm packs only files under `plugin/`, so `prepack` copies it there.
