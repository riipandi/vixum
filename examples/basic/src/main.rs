//! One axum server in front of a TanStack Router SPA: through Vite's dev server when
//! `VITE_DEV_SERVER` is set, from the files of `vite build` otherwise.

use std::error::Error;
use std::fs;

use axum::Router;
use axum::http::{StatusCode, request::Parts};
use tokio::net::TcpListener;
use tower_http::services::ServeDir;
use vixum::{Page, Route, Shell, Vixum};

const DIST: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/dist");

fn spa() -> Result<Router, Box<dyn Error>> {
    let shell = Shell::new("en")
        .head(r#"<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">"#)
        .body("<p>Loading…</p>");

    #[cfg(debug_assertions)]
    if let Ok(origin) = std::env::var("VITE_DEV_SERVER") {
        return Ok(Vixum::dev(shell, &origin, "/app/main.tsx")?.into_router(page));
    }

    let manifest = fs::read_to_string(format!("{DIST}/.vite/manifest.json"))?;
    let routes = fs::read_to_string(format!("{DIST}/routes.json"))?;
    let assets = Router::new().fallback_service(ServeDir::new(DIST));
    Ok(Vixum::embedded(shell, &manifest, &routes, assets)?.into_router(page))
}

/// The head and status of each document. The title comes from the route's `staticData`, in the same
/// template as `app/routes/__root.tsx`, so a crawler reads what the browser shows.
async fn page(_parts: Parts, route: Route) -> Page {
    if route == Route::NotFound {
        return Page::new("Not Found - Gringotts")
            .status(StatusCode::NOT_FOUND)
            .noindex(true);
    }
    let page = Page::new(
        route
            .title()
            .map_or_else(|| "Gringotts".to_owned(), |title| format!("{title} - Gringotts")),
    );
    match (route.param("vaultId"), route.description()) {
        (Some(id), _) => page.description(format!("Vault {id} at Gringotts.")),
        (None, Some(description)) => page.description(description),
        (None, None) => page,
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let addr = std::env::var("BIND_ADDR").unwrap_or_else(|_| "127.0.0.1:3000".to_owned());
    let listener = TcpListener::bind(&addr).await?;
    println!("listening on http://{}", listener.local_addr()?);
    axum::serve(listener, spa()?).await?;
    Ok(())
}
