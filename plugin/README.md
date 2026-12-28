# vite-plugin-vixum

The Vite side of the [`vixum` Rust crate](https://crates.io/crates/vixum). The crate lets an [axum](https://github.com/tokio-rs/axum) server render the HTML document of a Vite single-page app, so every page has its own title, description, and HTTP status. This plugin gives the server what only Vite knows:

- in development, the document after Vite's HTML transforms (the HMR client, the React preamble, tags from other plugins) and the current route table;
- in a build, a `routes.json` with every route of the app, its title, and its description.

It does nothing useful without the crate. Start with the [project README](https://github.com/riipandi/vixum#readme), which sets up both sides.

> [!IMPORTANT]
> Version 0.1 supports [TanStack Router](https://tanstack.com/router) for React only.

## Install

```sh
npm install --save-dev vite-plugin-vixum
```

It needs Vite 8, `@tanstack/react-router` 1.132 or later, and Node.js 22.12 or later.

## Configure Vite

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
      autoCodeSplitting: true,
      routesDirectory: resolve('app/routes'),
      generatedRouteTree: resolve('app/routes.gen.ts')
    }),
    react()
  ],
  build: {
    manifest: true,
    rolldownOptions: { input: resolve('app/main.tsx') }
  },
  server: {
    ...vite,
    strictPort: true,
    hmr: { host: vite.host, clientPort: vite.port }
  }
})
```

- **No `index.html`.** The Rust server renders the document. Delete the file, and name the entry module in `rolldownOptions.input` instead.
- **`build.manifest: true`** writes `.vite/manifest.json`, where the crate finds the hashed names of the entry's script and stylesheets.
- **`server.hmr`** holds Vite's own address. The browser opens the axum server, which proxies modules but not the HMR socket, so the client has to reach Vite directly.
- **`strictPort`** keeps Vite on the port the axum server was told about.

Open the axum server's address in the browser, not Vite's.

## Options

### `routeTree`

The module that exports `routeTree`, the file TanStack Router generates. Give an absolute path, or a path from the Vite root that starts with `/`.

### `plugins`

A function that returns the Vite plugins the route modules need in order to load. Optional.

To list the routes, a build loads the route tree in a small Vite server of its own, which does not read your Vite config. That is enough for TypeScript, JSX, and `paths` from `tsconfig.json`. A route that imports something only a plugin can compile, such as StyleX styles or a virtual module, fails there unless you pass that plugin:

```ts
vixum({
  routeTree: resolve('app/routes.gen.ts'),
  plugins: () => [stylex()]
})
```

It is a function because each server needs its own plugin instances. Development reads the routes through your running dev server, so the option has no effect there.

## Titles and descriptions

Set `pageTitle` and `pageDescription` in a route's `staticData`:

```tsx
export const Route = createFileRoute('/vaults/$vaultId')({
  staticData: { pageTitle: 'Vault', pageDescription: () => 'A vault at Gringotts.' },
  component: Vault
})
```

Each is a string, or a function that takes no arguments and returns one, such as a translated message. The plugin calls the function when it reads the routes. A route without its own value takes the nearest one up its parent chain, and the two are looked up separately.

Declare the fields once so TypeScript checks them:

```ts
declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    pageTitle?: string | (() => string)
    pageDescription?: string | (() => string)
  }
}
```

The server receives them as `route.title()` and `route.description()`. The browser does not set `document.title` from them by itself; [the example's root route](https://github.com/riipandi/vixum/blob/main/examples/basic/app/routes/__root.tsx) shows how to render the same title while the user navigates.

## Wire contract

The endpoints, `routes.json`, and the route table's shape are described in [the wire contract](https://github.com/riipandi/vixum/blob/main/docs/wire-contract.md). Use the same version of the plugin and the crate.

## Limits

- TanStack Router for React is the only supported router.
- Reading the routes runs your route modules in Node.js. A module that touches `window` or `document` while it loads fails the build.
- The build's route reader does not see your config's `define`, `resolve.alias`, or `envPrefix`. Use `paths` in `tsconfig.json` for aliases, or pass a plugin through `plugins`. An alias that starts with `#/` needs Vite 8.1.
- Titles are read once per build, so a title function gives one language. Set a title that depends on the request or on data in the server's resolver.
- Vite's `base` stays `/`: the crate serves the app from the site root.

## License

[MIT](https://github.com/riipandi/vixum/blob/main/LICENSE)
