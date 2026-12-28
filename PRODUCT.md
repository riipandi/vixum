# Product

## Platform

A library in two packages: a Rust crate for servers built on axum, and a Vite plugin for the app they serve.

## Stack

Rust (axum, hyper) for the crate; TypeScript, Vite, and TanStack Router for the plugin; Vitest for its tests; Bun as the package manager; `just` for every task.

## Users

Developers who serve a Vite and React single-page app from their own axum server. They know Rust and TypeScript, already have both halves of the app, and want pages that search engines and link previews can read without running a JavaScript server.

## Product Purpose

Let the axum server own the HTML document: each page has its own title, description, canonical URL, and HTTP status, in development as in production, while the app itself stays client-rendered. Success is a developer who adds the crate and the plugin to an existing app, deletes `index.html`, and sees the right title and a real 404 in the response to `curl`.

## Positioning

Between a static `index.html`, which gives every page the same head and a 200, and full server-side rendering, which needs a JavaScript runtime in production. Vixum renders the head and the status in Rust, and leaves the body to the browser.

## Operating Context

In production the app reads Vite's manifest and the route table and hands them to the crate, with a router for the assets. In development the browser opens the axum server, which asks a running Vite dev server for everything it does not render itself. The two packages meet in [the wire contract](docs/wire-contract.md).

## Capabilities and Constraints

- TanStack Router for React is the only supported router in version 0.1. The public API has no pluggable route source.
- The body is not server-rendered: a crawler that runs no JavaScript sees the head and the static shell.
- Development needs both packages. Production works with the crate alone, without titles from the routes and without telling an unknown path.
- The app is served from the site root, and a build has one entry.
- The crate and the npm package share one version and are released together.

## Brand Commitments

The name is vixum, in lower case in code and on both registries. There is no logo.

## Evidence on Hand

No customers, testimonials, or benchmarks exist, and none should be invented. Real content is the repository itself: the READMEs, `docs/`, the tests, and the example app.

## Product Principles

- One source for a page's title: the route's `staticData`, read by the server and the browser alike.
- The same answer in both modes: a navigation gets the same status and head in development and production.
- Fail at startup, not in a visitor's browser: a bad manifest, route table, or font name is an error before the server listens.
- Stay small: the app keeps its own asset serving, headers, and data loading; vixum renders the document.
- Say only what the repository can show.
