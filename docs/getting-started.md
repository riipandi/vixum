# Getting started

This page sets up a Vite app with TanStack Router behind an axum server.

## Install

```sh
cargo add vixum
cargo add axum
cargo add tokio --features macros,net,rt-multi-thread
cargo add tower-http --features fs
npm install --save-dev vite-plugin-vixum
```

The crate needs Rust 1.88 or later and axum 0.8. `tower-http` is only what the example below serves files with; any `axum::Router` works.

## 1. Vite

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

The [plugin's README](../plugin/README.md) explains each setting.

## 2. A route with a title

```tsx
// app/routes/vaults.$vaultId.tsx
export const Route = createFileRoute('/vaults/$vaultId')({
  staticData: { pageTitle: 'Vault', pageDescription: 'A vault at Gringotts.' },
  component: Vault
})
```

## 3. The server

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

## 4. Run it

```sh
# Development, in two terminals; open http://127.0.0.1:3000
npx vite
VITE_DEV_SERVER=http://127.0.0.1:5173 cargo run

# Production
npx vite build
cargo run --release
```

[`examples/basic`](../examples/basic) is this setup as a complete app.

## Next

- [The crate](crate.md): the API, path matching, and font preloads.
- [The Vite plugin](../plugin/README.md): its options and the Vite settings.
