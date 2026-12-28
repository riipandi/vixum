# The crate

The API reference is on [docs.rs](https://docs.rs/vixum). This page explains how the parts behave together. To set up an app, start with [Getting started](getting-started.md).

## How a request is answered

| Request | Production (`Vixum::embedded`) | Development (`Vixum::dev`) |
| --- | --- | --- |
| Navigation | The document: your shell, the page's head, and the entry tags from Vite's manifest | The same document, run through Vite's `transformIndexHtml` (HMR client, React preamble, tags from other plugins) |
| Anything else | Your assets router | Proxied to the Vite dev server |
| A path no route matches | `Route::NotFound`, so your resolver can answer 404; the app still loads and shows its not-found page | The same, with the table read again on every navigation |

A navigation is a `GET` or `HEAD` request that accepts `text/html`, or whose path has no file extension. Paths that start with `/@` or `/__` never are. The browser opens the axum server's port in both modes.

## API

- `Shell`: the static document around every page: `lang`, shared `head` markup, `body` markup inside the root element, `root_id` (default `root`), and `preload_fonts`. It is trusted markup, written as is.
- `Page`: one page's head and status: `status`, `title`, `description`, `canonical`, `image` (Open Graph and a large Twitter card), `noindex`, `json_ld`, and raw `head`. Every value is HTML-escaped except `head`; JSON-LD escapes `<`, so it cannot close its script. Never pass request data to `head`.
- `Route`: what the route table says about the path: `Matched { pattern, params, title, description }`, `NotFound`, or `Unknown` (no table). `route.param("vaultId")` reads a percent-decoded path param (a splat is `_splat`); `route.title()` and `route.description()` are the route's `staticData`.
- `Vixum::embedded(shell, manifest, routes, assets)`: production. It fails on a manifest without an entry chunk, JSON that does not parse, or a preloaded font the manifest lacks.
- `Vixum::dev(shell, origin, entry)`: development. It fails on an origin that is not an absolute `http` URL.
- `Vixum::document_header(name, value)`: adds a response header to every document, such as a `Content-Security-Policy`, and not to assets.
- `Vixum::into_router(resolver)`: the axum router that answers every request.

## Matching

Matching follows TanStack Router: static segments compare case-insensitively and win, then params with a static prefix or suffix (`report-{$year}.pdf`), then bare ones. `$param`, `{$param}`, an optional `{-$param}`, and a trailing `$` splat are supported. Query strings take no part; read them from the request in the resolver.

## Font preloads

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

## Limits

- TanStack Router is the only supported router.
- The app is served from the site root: Vite's `base` stays `/`, and entry tags are root-relative.
- The document's body is not server-rendered; a crawler that runs no JavaScript sees the head and your shell.
- The manifest's first entry chunk is the one loaded, so a build has one entry.
- The HMR socket is not proxied. The browser connects to Vite directly, which keeps the page connected while the server restarts.
- `Vixum::dev` is for debug builds. It proxies to a development server and waits for Vite on every navigation.
- Documents are sent with `cache-control: no-cache`. Set long cache times for the hashed files under `/assets/` in your assets router.
