import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { build, createServer, type ViteDevServer } from 'vite'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

const root = join(import.meta.dirname, '..')
const configFile = join(root, 'vite.config.ts')

let bin: string

// The binary's path comes from Cargo, which a custom target directory moves.
beforeAll(() => {
  const args = ['build', '-p', 'example-basic', '--locked', '--message-format=json']
  const out = execFileSync('cargo', args, { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 26 })
  const executable = out
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line): { executable?: string | null } => JSON.parse(line))
    .findLast((message) => message.executable)?.executable
  if (!executable) throw new Error('cargo built no executable')
  bin = executable
}, 300_000)

/** Starts the axum server on a free port and resolves with its origin. */
async function serve(env: Record<string, string>): Promise<[ChildProcess, string]> {
  const child = spawn(bin, {
    env: { ...env, BIND_ADDR: '127.0.0.1:0' },
    stdio: ['ignore', 'pipe', 'inherit']
  })
  for await (const line of createInterface({ input: child.stdout })) {
    const origin = /listening on (\S+)/.exec(line)?.[1]
    if (origin) return [child, origin]
  }
  throw new Error('the server exited before it listened')
}

async function stop(child?: ChildProcess) {
  if (!child || child.exitCode !== null) return
  child.kill()
  await once(child, 'exit')
}

/** What the axum server answers in either mode. */
function documents(origin: () => string) {
  const open = async (path: string) => {
    const res = await fetch(origin() + path, { headers: { accept: 'text/html' } })
    return { status: res.status, html: await res.text() }
  }

  test('a known route answers 200 with its staticData title and description', async () => {
    const { status, html } = await open('/')
    expect(status).toBe(200)
    expect(html).toContain('<title>Home - Gringotts</title>')
    expect(html).toContain(
      '<meta name="description" content="The wizarding bank on Diagon Alley.">'
    )
  })

  test('a staticData title may be a function', async () => {
    expect((await open('/vaults')).html).toContain('<title>Vaults - Gringotts</title>')
  })

  test('a route with a param gives the server the param', async () => {
    const { status, html } = await open('/vaults/713')
    expect(status).toBe(200)
    expect(html).toContain('<title>Vault - Gringotts</title>')
    expect(html).toContain('content="Vault 713 at Gringotts."')
  })

  test('an unknown path answers 404 with the SPA', async () => {
    const { status, html } = await open('/chamber-of-secrets')
    expect(status).toBe(404)
    expect(html).toContain('<title>Not Found - Gringotts</title>')
    expect(html).toContain('<div id="root">')
    expect(html).toContain('<script type="module"')
  })
}

describe('development, through the Vite dev server', () => {
  let vite: ViteDevServer
  let server: ChildProcess
  let origin: string

  beforeAll(async () => {
    vite = await createServer({ configFile, logLevel: 'warn', server: { port: 0 } })
    await vite.listen()
    const address = vite.httpServer?.address()
    if (!address || typeof address === 'string') throw new Error('Vite is not listening')
    ;[server, origin] = await serve({ VITE_DEV_SERVER: `http://127.0.0.1:${address.port}` })
  }, 30_000)

  afterAll(async () => {
    await stop(server)
    await vite?.close()
  })

  documents(() => origin)

  test('the document has the HMR client, and modules come through the server', async () => {
    const html = await (await fetch(origin)).text()
    expect(html).toContain('/@vite/client')
    expect(html).toContain('/@react-refresh')
    const entry = await fetch(`${origin}/app/main.tsx`)
    expect(entry.status).toBe(200)
    expect(entry.headers.get('content-type')).toContain('javascript')
  })
})

describe('production, from the build', () => {
  let server: ChildProcess
  let origin: string

  beforeAll(async () => {
    await build({ configFile, logLevel: 'warn' })
    ;[server, origin] = await serve({})
  }, 60_000)

  afterAll(() => stop(server))

  documents(() => origin)

  test('the entry script is served, and the build metadata is not', async () => {
    const html = await (await fetch(origin)).text()
    expect(html).not.toContain('/@vite/client')
    const src = /<script type="module" crossorigin src="([^"]+)">/.exec(html)?.[1]
    expect((await fetch(origin + src)).status).toBe(200)
    expect((await fetch(`${origin}/routes.json`)).status).toBe(404)
    expect((await fetch(`${origin}/.vite/manifest.json`)).status).toBe(404)
  })
})
