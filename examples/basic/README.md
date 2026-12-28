# Basic example

A TanStack Router app whose HTML document is rendered by axum. It uses the crate and the Vite plugin from this repository.

```sh
# From the repository root, once
bun install

just example-dev      # Vite and the server with hot reload
just example-start    # the production build
just example-test     # both modes, checked over HTTP
```

Then open <http://127.0.0.1:3000>. `/vaults/713` is a route with a param, and `/chamber-of-secrets` answers 404.

- `src/main.rs`: the server, and the resolver that gives each page its head and status.
- `vite.config.ts`: the Vite settings the server relies on.
- `app/routes/`: the routes, with their titles in `staticData`.
