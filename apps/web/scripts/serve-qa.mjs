import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    host: { type: 'string', default: '127.0.0.1' },
    port: { type: 'string', default: '4197' },
    root: { type: 'string' },
  },
})
const { host } = values
const port = Number(values.port)
const octets = host.split('.').map(Number)
const privateIPv4 =
  octets.length === 4 &&
  octets.every(
    (value) => Number.isInteger(value) && value >= 0 && value <= 255,
  ) &&
  (octets[0] === 10 ||
    (octets[0] === 192 && octets[1] === 168) ||
    (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31))
if (
  (host !== '127.0.0.1' && !privateIPv4) ||
  !Number.isInteger(port) ||
  port < 1024 ||
  port > 65535
)
  throw new Error(
    'Use 127.0.0.1 or a private IPv4 address and an unprivileged port.',
  )
const root = resolve(
  values.root ?? fileURLToPath(new URL('../dist/', import.meta.url)),
)
const entry = join(root, 'index.html')
await stat(entry)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
}

const headerFile = await readFile(join(root, '_headers'), 'utf8')
const sharedHeaders = Object.fromEntries(
  (headerFile.match(/^\/\*\r?\n((?: +[^\r\n]+\r?\n)+)/)?.[1] ?? '')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const colon = line.indexOf(':')
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
    }),
)

const origin = `http://${host}:${port}`
const sample = JSON.stringify({
  today: 2,
  total: 5,
  since: null,
  day: '2026-01-01',
  timezone: 'Asia/Seoul',
})
const cookie =
  'leeeeeoy_visit=qa-fixture; Path=/api/visits; HttpOnly; SameSite=Lax'

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, origin).pathname)
    response.setHeader('X-Robots-Tag', 'noindex, nofollow')
    response.setHeader(
      'Cache-Control',
      path === '/api/visits' ? 'no-store' : 'no-cache',
    )
    for (const [name, value] of Object.entries(sharedHeaders))
      response.setHeader(name, value)
    if (path === '/api/visits') {
      if (request.method === 'POST' || request.method === 'DELETE') {
        if (
          request.headers.origin !== origin ||
          (request.method === 'POST' &&
            request.headers['x-visit-consent'] !== 'granted')
        ) {
          response.writeHead(403).end()
          return
        }
        response.setHeader(
          'Set-Cookie',
          `${cookie}${request.method === 'DELETE' ? '; Max-Age=0' : ''}`,
        )
      } else if (request.method !== 'GET') {
        response.writeHead(405).end()
        return
      }
      if (request.method === 'DELETE') response.writeHead(204).end()
      else
        response.writeHead(200, { 'Content-Type': types['.json'] }).end(sample)
      return
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405).end()
      return
    }
    let file = resolve(root, `.${path}`)
    if (
      (file !== root && !file.startsWith(root + sep)) ||
      path.split('/').some((segment) => segment.startsWith('.'))
    ) {
      response.writeHead(404).end()
      return
    }
    const info = await stat(file).catch(() => null)
    if (!info?.isFile()) {
      if (extname(path) || path.startsWith('/api/')) {
        response.writeHead(404).end()
        return
      }
      file = entry
    }
    response.setHeader(
      'Content-Type',
      types[extname(file)] ?? 'application/octet-stream',
    )
    if (request.method === 'HEAD') response.end()
    else
      createReadStream(file)
        .on('error', () => response.destroy())
        .pipe(response)
  } catch {
    response.writeHead(400).end()
  }
}).listen(port, host, () => console.log(`Local QA mock ready at ${origin}`))
