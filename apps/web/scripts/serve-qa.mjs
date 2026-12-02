import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { extname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    host: { type: 'string', default: '127.0.0.1' },
    port: { type: 'string', default: '4197' },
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
const root = fileURLToPath(new URL('../dist/', import.meta.url))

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

const files = new Map()
for (const file of await readdir(root, {
  recursive: true,
  withFileTypes: true,
})) {
  if (!file.isFile() || !Object.hasOwn(types, extname(file.name))) continue
  const absolute = join(file.parentPath, file.name)
  const segments = relative(root, absolute).split(sep)
  if (segments.some((segment) => segment.startsWith('.'))) continue
  files.set(`/${segments.join('/')}`, absolute)
}
const entry = files.get('/index.html')
if (!entry) throw new Error('Build the Web application before running QA.')

const headerFile = await readFile(join(root, '_headers'), 'utf8')
const [globalPattern, ...headerLines] = headerFile.split('\n')
const sharedHeaders = new Map()
if (globalPattern.trimEnd() === '/*') {
  for (const line of headerLines) {
    if (!line.startsWith(' ')) break
    const colon = line.indexOf(':')
    if (colon > 0)
      sharedHeaders.set(
        line.slice(0, colon).trim(),
        line.slice(colon + 1).trim(),
      )
  }
}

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
    for (const [name, value] of sharedHeaders) response.setHeader(name, value)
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
    if (path.split('/').some((segment) => segment.startsWith('.'))) {
      response.writeHead(404).end()
      return
    }
    const file = files.get(path)
    if (!file && (extname(path) || path.startsWith('/api/'))) {
      response.writeHead(404).end()
      return
    }
    const asset = file ?? entry
    response.setHeader('Content-Type', types[extname(asset)])
    if (request.method === 'HEAD') response.end()
    else
      createReadStream(asset)
        .on('error', () => response.destroy())
        .pipe(response)
  } catch {
    response.writeHead(400).end()
  }
}).listen(port, host, () => console.log(`Local QA mock ready at ${origin}`))
