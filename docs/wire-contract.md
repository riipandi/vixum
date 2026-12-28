# The wire contract

The `vixum` crate and the `vite-plugin-vixum` npm package meet only here: two endpoints on the Vite dev server, and one file in the build output. A change to any of it lands in both packages in the same commit.

## Development

The plugin adds both endpoints to the Vite dev server, and the crate calls them once per navigation.

### `POST /__vixum/transform?url=<url>`

- `url` is the path and query of the navigation, percent-encoded.
- The request body is the HTML document the crate rendered.
- The answer is the document after Vite's `transformIndexHtml`, as `text/html; charset=utf-8`.

Any answer other than a success makes the crate answer the navigation with 502.

### `GET /__vixum/routes.json`

The answer is the [route table](#the-route-table), read from the route tree on each request. When this call fails, the crate resolves the navigation as `Route::Unknown`.

## Build

- The plugin writes the [route table](#the-route-table) to `routes.json` at the root of Vite's output directory.
- Vite writes `.vite/manifest.json` there when `build.manifest` is `true`. The crate reads the entry's script, stylesheets, and static imports from it.

The app passes the text of both files to `Vixum::embedded`. The crate answers 404 for `/routes.json` and everything under `/.vite/`.

## The route table

A JSON array with one object per route the app can navigate to:

```json
[
  { "path": "/", "title": "Home" },
  { "path": "/vaults/$vaultId", "title": "Vault", "description": "A vault at Gringotts." }
]
```

| Field | Type | Meaning |
| --- | --- | --- |
| `path` | string, required | The TanStack Router full path, such as `/vaults/$vaultId` |
| `title` | string, optional | The nearest `staticData.pageTitle` up the route's parent chain |
| `description` | string, optional | The nearest `staticData.pageDescription` up the route's parent chain |

The crate also accepts `null`, which means there is no table: every navigation resolves as `Route::Unknown`.
