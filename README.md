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

## Install

```sh
cargo add vixum
npm install --save-dev vite-plugin-vixum
```

The crate needs Rust 1.88 or later and axum 0.8. The plugin needs Vite 8 and Node.js 22.12 or later.

## Example

The server decides the head and the status of each page:

```rust
use axum::Router;
use axum::http::StatusCode;
use vixum::{Page, Route, Shell, Vixum};

/// `manifest` and `routes` are files of the Vite build; `assets` serves the rest of it.
fn spa(manifest: &str, routes: &str, assets: Router) -> Result<Router, vixum::Error> {
    let shell = Shell::new("en").head(r#"<meta charset="utf-8">"#);

    Ok(Vixum::embedded(shell, manifest, routes, assets)?.into_router(|_request, route| async move {
        match route {
            Route::NotFound => Page::new("Not Found").status(StatusCode::NOT_FOUND),
            _ => Page::new(route.title().unwrap_or("Gringotts")),
        }
    }))
}
```

In development, `Vixum::dev` takes the place of `Vixum::embedded` and renders through your running Vite dev server, with hot reload.

## Documentation

- [Getting started](https://github.com/riipandi/vixum/blob/main/docs/getting-started.md): set up Vite, the routes, and the server, step by step.
- [The crate](https://github.com/riipandi/vixum/blob/main/docs/crate.md): how requests are answered, the API, path matching, font preloads, and the limits.
- [The Vite plugin](https://github.com/riipandi/vixum/blob/main/plugin/README.md): its options, titles and descriptions, and the limits.
- [The wire contract](https://github.com/riipandi/vixum/blob/main/docs/wire-contract.md): what the two packages exchange. Use the same version of both.
- [API reference](https://docs.rs/vixum) on docs.rs.
- [`examples/basic`](https://github.com/riipandi/vixum/tree/main/examples/basic): a complete app.

## Contributing

[CONTRIBUTING.md](https://github.com/riipandi/vixum/blob/main/CONTRIBUTING.md) covers the setup and the checks. [CHANGELOG.md](https://github.com/riipandi/vixum/blob/main/CHANGELOG.md) lists the changes of both packages.

## License

[MIT](https://github.com/riipandi/vixum/blob/main/LICENSE). Unless you explicitly state otherwise, any contribution you intentionally submit for inclusion in this project is licensed the same way.
