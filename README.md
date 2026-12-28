# vixum

[![CI Rust](https://github.com/riipandi/vixum/actions/workflows/ci-rust.yml/badge.svg)](https://github.com/riipandi/vixum/actions/workflows/ci-rust.yml)
[![CI Plugin](https://github.com/riipandi/vixum/actions/workflows/ci-plugin.yml/badge.svg)](https://github.com/riipandi/vixum/actions/workflows/ci-plugin.yml)
[![CI Example](https://github.com/riipandi/vixum/actions/workflows/ci-example.yml/badge.svg)](https://github.com/riipandi/vixum/actions/workflows/ci-example.yml)
[![crates.io](https://img.shields.io/crates/v/vixum.svg?logo=rust)](https://crates.io/crates/vixum)
[![npm](https://img.shields.io/npm/v/vite-plugin-vixum.svg?logo=npm)](https://www.npmjs.com/package/vite-plugin-vixum)
[![docs.rs](https://img.shields.io/docsrs/vixum?logo=docsdotrs)](https://docs.rs/vixum)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/riipandi/vixum/blob/main/LICENSE)

Vixum lets an [axum](https://github.com/tokio-rs/axum) server render the HTML document of a Vite single-page app. Every page answers crawlers and link previews with its own title, description, and HTTP status, and the React app takes over in the browser as usual. There is no JavaScript runtime on the server: the body stays client-rendered.

It comes in two halves that share one version:

| Package | What it does |
| --- | --- |
| [`vixum` on crates.io](https://crates.io/crates/vixum) (this README) | Renders the document, serves the build, and proxies to Vite in development. |
| [`vite-plugin-vixum` on npm](https://github.com/riipandi/vixum/blob/main/plugin/README.md) | The Vite plugin: gives the crate the route table and Vite's HTML transforms. |

> [!IMPORTANT]
> Version 0.1 supports [TanStack Router](https://tanstack.com/router) only. The route table is read from its route tree, and the path matching follows its rules.

## How a request is answered

| Request | Production (`Vixum::embedded`) | Development (`Vixum::dev`) |
| --- | --- | --- |
| Navigation | The document: your shell, the page's head, and the entry tags from Vite's manifest | The same document, run through Vite's `transformIndexHtml` (HMR client, React preamble, tags from other plugins) |
| Anything else | Your assets router | Proxied to the Vite dev server |
| A path no route matches | `Route::NotFound`, so your resolver can answer 404; the app still loads and shows its not-found page | The same, with the table read again on every navigation |

A navigation is a `GET` or `HEAD` request that accepts `text/html`, or whose path has no file extension. Paths that start with `/@` or `/__` never are. The browser opens the axum server's port in both modes.

## Install

```sh
cargo add vixum
cargo add axum
cargo add tokio --features macros,net,rt-multi-thread
cargo add tower-http --features fs
npm install --save-dev vite-plugin-vixum
```

The crate needs Rust 1.88 or later and axum 0.8. `tower-http` is only what the example below serves files with; any `axum::Router` works.

## Set up

### 1. Vite

Delete `index.html`: the server owns the document now. Make the entry module the build input, turn the manifest on, and add the plugin.

```ts
// vite.config.ts
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { vixum } from 'vite-plugin-vixum'

const vite = { host: '127.0.0.1', port: 5173 }

export default defineConfig({
  plugins: [
    vixum({ routeTree: resolve('app/routes.gen.ts') }),
    tanstackRouter({
      target: 'react',
      routesDirectory: resolve('app/routes'),
      generatedRouteTree: resolve('app/routes.gen.ts')
    }),
    react()
  ],
  build: { manifest: true, rolldownOptions: { input: resolve('app/main.tsx') } },
  server: { ...vite, strictPort: true, hmr: { host: vite.host, clientPort: vite.port } }
})
```

The [plugin's README](https://github.com/riipandi/vixum/blob/main/plugin/README.md) explains each setting.

### 2. A route with a title

```tsx
// app/routes/vaults.$vaultId.tsx
export const Route = createFileRoute('/vaults/$vaultId')({
  staticData: { pageTitle: 'Vault', pageDescription: 'A vault at Gringotts.' },
  component: Vault
})
```

### 3. The server

```rust,no_run
// src/main.rs
use std::error::Error;

use axum::Router;
use axum::http::{StatusCode, request::Parts};
use tower_http::services::ServeDir;
use vixum::{Page, Route, Shell, Vixum};

fn spa() -> Result<Router, Box<dyn Error>> {
    let shell = Shell::new("en")
        .head(r#"<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">"#)
        .body("<p>Loading…</p>");

    // In development the Vite dev server compiles the app.
    #[cfg(debug_assertions)]
    if let Ok(origin) = std::env::var("VITE_DEV_SERVER") {
        return Ok(Vixum::dev(shell, &origin, "/app/main.tsx")?.into_router(page));
    }

    let manifest = std::fs::read_to_string("dist/.vite/manifest.json")?;
    let routes = std::fs::read_to_string("dist/routes.json")?;
    let assets = Router::new().fallback_service(ServeDir::new("dist"));
    Ok(Vixum::embedded(shell, &manifest, &routes, assets)?.into_router(page))
}

/// The head and status of each document.
async fn page(_request: Parts, route: Route) -> Page {
    match route {
        Route::NotFound => Page::new("Not Found").status(StatusCode::NOT_FOUND).noindex(true),
        _ if route.param("vaultId") == Some("713") => Page::new("Vault 713 - Gringotts")
            .description("Where the Philosopher's Stone was kept.")
            .canonical("https://example.com/vaults/713"),
        _ => Page::new(route.title().unwrap_or("Gringotts")),
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    // Your API routes go beside it: `Router::new().nest("/api", api).fallback_service(spa()?)`.
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(listener, spa()?).await?;
    Ok(())
}
```

The resolver (`page`) is async and receives the request parts, so a page can load its head from a database.

### 4. Run it

```sh
# Development, in two terminals; open http://127.0.0.1:3000
npx vite
VITE_DEV_SERVER=http://127.0.0.1:5173 cargo run

# Production
npx vite build
cargo run --release
```

[`examples/basic`](https://github.com/riipandi/vixum/tree/main/examples/basic) is this setup as a complete app.

## API

- `Shell`: the static document around every page: `lang`, shared `head` markup, `body` markup inside the root element, `root_id` (default `root`), and `preload_fonts`. It is trusted markup, written as is.
- `Page`: one page's head and status: `status`, `title`, `description`, `canonical`, `image` (Open Graph and a large Twitter card), `noindex`, `json_ld`, and raw `head`. Every value is HTML-escaped except `head`; JSON-LD escapes `<`, so it cannot close its script. Never pass request data to `head`.
- `Route`: what the route table says about the path: `Matched { pattern, params, title, description }`, `NotFound`, or `Unknown` (no table). `route.param("vaultId")` reads a percent-decoded path param (a splat is `_splat`); `route.title()` and `route.description()` are the route's `staticData`.
- `Vixum::embedded(shell, manifest, routes, assets)`: production. It fails on a manifest without an entry chunk, JSON that does not parse, or a preloaded font the manifest lacks.
- `Vixum::dev(shell, origin, entry)`: development. It fails on an origin that is not an absolute `http` URL.
- `Vixum::document_header(name, value)`: adds a response header to every document, such as a `Content-Security-Policy`, and not to assets.
- `Vixum::into_router(resolver)`: the axum router that answers every request.

### Matching

Matching follows TanStack Router: static segments compare case-insensitively and win, then params with a static prefix or suffix (`report-{$year}.pdf`), then bare ones. `$param`, `{$param}`, an optional `{-$param}`, and a trailing `$` splat are supported. Query strings take no part; read them from the request in the resolver.

### Font preloads

`Shell::preload_fonts(&["@fontsource/inter/files/inter-latin-400-normal.woff2"])` adds a preload link per font before the stylesheets. A source is the tail of a manifest key (the font's path in `node_modules`), and the hashed file name comes from the manifest. A source with no match is an error from `Vixum::embedded`, so a renamed font is caught at startup. Development emits no preload.

## With and without the npm plugin

- **Development needs the plugin.** `Vixum::dev` sends every document to an endpoint the plugin adds to Vite. Without it, each navigation answers 502.
- **Production works without it.** Pass `null` as the route table. Every navigation then resolves as `Route::Unknown`: no params, title, or description, and no way to tell an unknown path.

```rust
use axum::Router;
use vixum::{Page, Shell, Vixum};

let manifest = r#"{"app/main.tsx": {"file": "assets/main-a1.js", "isEntry": true}}"#;
let app = Vixum::embedded(Shell::new("en"), manifest, "null", Router::new())?
    .into_router(|_request, _route| async { Page::new("Gringotts") });
# let _: Router = app;
# Ok::<(), vixum::Error>(())
```

## Wire contract

The crate and the plugin meet at two development endpoints and one build file. [The wire contract](https://github.com/riipandi/vixum/blob/main/docs/wire-contract.md) describes them. Use the same version of both packages.

## Limits

- TanStack Router is the only supported router.
- The app is served from the site root: Vite's `base` stays `/`, and entry tags are root-relative.
- The document's body is not server-rendered; a crawler that runs no JavaScript sees the head and your shell.
- The manifest's first entry chunk is the one loaded, so a build has one entry.
- The HMR socket is not proxied. The browser connects to Vite directly, which keeps the page connected while the server restarts.
- `Vixum::dev` is for debug builds. It proxies to a development server and waits for Vite on every navigation.
- Documents are sent with `cache-control: no-cache`. Set long cache times for the hashed files under `/assets/` in your assets router.

## Contributing

[CONTRIBUTING.md](https://github.com/riipandi/vixum/blob/main/CONTRIBUTING.md) covers the setup and the checks. [CHANGELOG.md](https://github.com/riipandi/vixum/blob/main/CHANGELOG.md) lists the changes of both packages.

## License

[MIT](https://github.com/riipandi/vixum/blob/main/LICENSE). Unless you explicitly state otherwise, any contribution you intentionally submit for inclusion in this project is licensed the same way.
