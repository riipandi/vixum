# Changelog

All notable changes to this project will be documented in this file. The crate and the npm package share one version, and an entry names the one it concerns.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-12-28

The first release of the npm package, as `vite-plugin-vixum`. The crate's code is the same as in 0.1.0.

### Added

- npm package: the `vixum` Vite plugin serves the HTML transform and the route table in development and writes `routes.json` in a build, with titles and descriptions from TanStack Router's `staticData`.
- npm package: the `plugins` option gives the build's route reader the transforms the route modules need.

### Changed

- Crate: the README is shorter. The setup guide and the details moved to [`docs/`](https://github.com/riipandi/vixum/tree/main/docs).

### Fixed

- Crate: the README and the docs name the npm package `vite-plugin-vixum`. Those of 0.1.0 say `vixum`, which does not exist on npm.

## [0.1.0] - 2026-12-28

The first release, of the crate only: an axum server renders the HTML document of a Vite single-page app that uses TanStack Router.

### Added

- Crate: `Vixum::embedded` renders each document from Vite's build manifest and serves the assets, and `Vixum::dev` renders through a running Vite dev server and proxies everything else to it.
- Crate: `Page` sets a document's title, description, canonical URL, link-preview image, robots, JSON-LD, and HTTP status; `Shell` is the markup every page shares, with optional font preloads.
- Crate: `Route` gives the page resolver the matched pattern, its params, and the route's title and description, and tells an unknown path from a known one.
- Crate: `Vixum::document_header` adds a response header, such as a `Content-Security-Policy`, to every document.

[Unreleased]: https://github.com/riipandi/vixum/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/riipandi/vixum/releases/tag/v0.1.1
[0.1.0]: https://github.com/riipandi/vixum/tree/31695241fee867aa0a7246c568e63ad89d9f644f
