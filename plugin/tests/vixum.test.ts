import { tanstackRouter } from '@tanstack/router-plugin/vite'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  build,
  createServer,
  type InlineConfig,
  type Plugin,
  type PluginOption,
  type ViteDevServer
} from 'vite'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { vixum } from '../src/index.ts'

const table = [
  { path: '/', title: 'Home', description: 'The wizarding bank.' },
  { path: '/vaults', title: 'Vaults', description: 'Every vault under Gringotts.' },
  { path: '/vaults/$vaultId', title: 'Vault', description: 'Every vault under Gringotts.' },
  { path: '/vaults/$vaultId/keys', title: 'Vault', description: 'Every vault under Gringotts.' }
]

interface RouteEntry {
  path: string
  title?: string
  description?: string
}

const parse = (json: string): RouteEntry[] => JSON.parse(json)

const byPath = (routes: RouteEntry[]) => routes.toSorted((a, b) => a.path.localeCompare(b.path))

let root: string

// Inside the package, so the fixture resolves its node_modules.
beforeEach(async () => {
  const tmp = join(import.meta.dirname, '.tmp')
  await mkdir(tmp, { recursive: true })
  root = await mkdtemp(join(tmp, 'app-'))
  await cp(join(import.meta.dirname, 'fixture'), root, { recursive: true })
})

afterEach(() => rm(root, { recursive: true, force: true }))

const config = (extra: Plugin[] = [], plugins?: () => PluginOption[]): InlineConfig => ({
  root,
  configFile: false,
  logLevel: 'silent',
  plugins: [
    vixum({ routeTree: join(root, 'app/routes.gen.ts'), plugins }),
    tanstackRouter({
      target: 'react',
      routesDirectory: join(root, 'app/routes'),
      generatedRouteTree: join(root, 'app/routes.gen.ts'),
      disableLogging: true
    }),
    ...extra
  ],
  resolve: { tsconfigPaths: true },
  build: { manifest: true, rolldownOptions: { input: join(root, 'app/main.tsx') } },
  server: { host: '127.0.0.1', port: 0 }
})

/** A module only this plugin can load, as a compile-time library's would be. */
const motto = (): Plugin => ({
  name: 'motto',
  resolveId: (id) => (id === 'virtual:motto' ? '\0motto' : null),
  load: (id) => (id === '\0motto' ? `export default 'Fortius Quo Fidelius'` : null)
})

const addMottoRoute = () =>
  writeFile(
    join(root, 'app/routes/motto.tsx'),
    `import { createFileRoute } from '@tanstack/react-router'
import motto from 'virtual:motto'

export const Route = createFileRoute('/motto')({ staticData: { pageTitle: motto } })
`
  )

describe('dev server', () => {
  let server: ViteDevServer | undefined
  let origin: string

  const start = async (extra: Plugin[] = []) => {
    server = await createServer(config(extra))
    await server.listen()
    const address = server.httpServer?.address()
    if (!address || typeof address === 'string') throw new Error('Vite is not listening')
    origin = `http://127.0.0.1:${address.port}`
  }

  afterEach(async () => {
    await server?.close()
    server = undefined
  })

  const routes = async () => {
    const res = await fetch(`${origin}/__vixum/routes.json`)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('application/json')
    return byPath(parse(await res.text()))
  }

  test('transform answers the document after transformIndexHtml, for the given URL', async () => {
    const seen: string[] = []
    await start([
      {
        name: 'record-url',
        transformIndexHtml: (_html, ctx) => {
          seen.push(ctx.originalUrl ?? ctx.path)
          return [{ tag: 'meta', attrs: { name: 'bank', content: 'Gringotts' } }]
        }
      }
    ])
    const html = '<!doctype html><html><head><title>Vault café</title></head><body></body></html>'
    const url = encodeURIComponent('/vaults/713?key=gold&owner=Hagrid')
    const res = await fetch(`${origin}/__vixum/transform?url=${url}`, {
      method: 'POST',
      body: html
    })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8')
    const body = await res.text()
    expect(body).toContain('<title>Vault café</title>')
    expect(body).toContain('/@vite/client')
    expect(body).toContain('<meta name="bank" content="Gringotts">')
    expect(seen).toEqual(['/vaults/713?key=gold&owner=Hagrid'])
  })

  test('transform only answers POST', async () => {
    await start()
    const res = await fetch(`${origin}/__vixum/transform?url=/`)
    expect(await res.text()).not.toContain('/@vite/client')
  })

  test('the route table lists every full path with the nearest title and description', async () => {
    await start()
    expect(await routes()).toEqual(table)
  })

  test('a route added while the server runs is in the next table', async () => {
    await start()
    expect((await routes()).map((route) => route.path)).not.toContain('/goblins')
    await writeFile(
      join(root, 'app/routes/goblins.tsx'),
      `import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/goblins')({ staticData: { pageTitle: 'Goblins' } })
`
    )
    await vi.waitFor(
      async () =>
        expect(await routes()).toContainEqual({
          path: '/goblins',
          title: 'Goblins',
          description: 'The wizarding bank.'
        }),
      { timeout: 15_000, interval: 100 }
    )
  })
})

const output = (file: string) => readFile(join(root, 'dist', file), 'utf8')

describe('build', () => {
  test('writes routes.json at the output root, beside the manifest', async () => {
    await build(config())
    expect(byPath(parse(await output('routes.json')))).toEqual(table)
    expect(Object.values(JSON.parse(await output('.vite/manifest.json')))).toContainEqual(
      expect.objectContaining({ src: 'app/main.tsx', isEntry: true })
    )
  })

  test('the plugins option gives the route reader the transforms the routes need', async () => {
    await addMottoRoute()
    await build(config([motto()], () => [motto()]))
    expect(parse(await output('routes.json'))).toContainEqual({
      path: '/motto',
      title: 'Fortius Quo Fidelius',
      description: 'The wizarding bank.'
    })
  })

  test('without the plugins option, a route that needs a transform fails the build', async () => {
    await addMottoRoute()
    await expect(build(config([motto()]))).rejects.toThrow('virtual:motto')
  })
})
