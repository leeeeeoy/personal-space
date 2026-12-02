import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

const data = {
  today: 2,
  total: 5,
  since: '2026-10-25',
  day: '2026-10-25',
  timezone: 'Asia/Seoul',
}
const consentKey = 'portfolio-analytics-consent-v2'

async function withClient(host, run) {
  const original = {
    window: globalThis.window,
    fetch: globalThis.fetch,
    storage: Object.getOwnPropertyDescriptor(globalThis, 'localStorage'),
  }
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: storage,
  })
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  globalThis.window = { location: new URL(`https://${host}/`) }
  try {
    const client = await server.ssrLoadModule('/src/visits.ts')
    const reload = async () => {
      server.moduleGraph.invalidateAll()
      return (await server.ssrLoadModule('/src/visits.ts')).loadVisitStats
    }
    await run(client.loadVisitStats, {
      values,
      reload,
      storage,
      retry: client.retryVisitWithdrawal,
    })
  } finally {
    globalThis.window = original.window
    globalThis.fetch = original.fetch
    if (original.storage)
      Object.defineProperty(globalThis, 'localStorage', original.storage)
    else delete globalThis.localStorage
    await server.close()
  }
}

test('visit totals are readable without consent and duplicate mount does not POST twice', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values }) => {
    const methods = []
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      return Response.json(data)
    }
    assert.deepEqual(await load(null), data)
    values.set(consentKey, 'granted')
    const first = load('granted')
    const second = load('granted')
    assert.equal(first, second)
    assert.deepEqual(await first, data)
    assert.deepEqual(methods, ['GET', 'POST'])
  })
})
test('withdrawal is queued after an in-flight registration and clears the cookie before reading', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values }) => {
    const methods = []
    let signalStarted
    const started = new Promise((resolve) => {
      signalStarted = resolve
    })
    let release
    const gate = new Promise((resolve) => {
      release = resolve
    })
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      if (options.method === 'POST') {
        signalStarted()
        await gate
      }
      return options.method === 'DELETE'
        ? new Response(null, { status: 204 })
        : Response.json(data)
    }
    values.set(consentKey, 'granted')
    const registration = load('granted')
    await started
    values.set(consentKey, 'denied')
    const withdrawal = load('denied')
    assert.deepEqual(methods, ['POST'])
    release()
    await registration
    await withdrawal
    assert.deepEqual(methods, ['POST', 'DELETE', 'GET'])
  })
})
test('visit stats stay on supported hosts and failures are not displayed as zeros', async () => {
  await withClient('example.test', async (load) => {
    globalThis.fetch = () =>
      assert.fail('unsupported host must not send a request')
    assert.equal(await load('granted'), null)
    assert.equal(await load('denied'), null)
  })
  await withClient('leeeeeoy.xyz', async (load) => {
    globalThis.fetch = async () => new Response('Unavailable', { status: 503 })
    assert.equal(await load('granted'), null)
  })
  await withClient('leeeeeoy.xyz', async (load) => {
    globalThis.fetch = async () => Response.json({ ...data, total: -1 })
    assert.equal(await load(null), null)
  })
})

test('a queued grant without Web Locks respects a denial from another tab', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values }) => {
    const firstRead = Promise.withResolvers()
    const methods = []
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      if (methods.length === 1) await firstRead.promise
      return Response.json(data)
    }
    const read = load(null)
    values.set(consentKey, 'granted')
    const pending = load('granted')
    values.set(consentKey, 'denied')
    firstRead.resolve()
    assert.deepEqual(await read, data)
    assert.deepEqual(await pending, data)
    assert.deepEqual(methods, ['GET', 'GET'])
  })
})

test('a grant that can no longer be checked uses credential-free totals', async () => {
  await withClient('leeeeeoy.xyz', async (load, { storage }) => {
    storage.getItem = () => {
      throw new Error('storage blocked')
    }
    const requests = []
    globalThis.fetch = async (_, options) => {
      requests.push([options.method, options.credentials])
      return Response.json(data)
    }
    assert.deepEqual(await load('granted'), data)
    assert.deepEqual(requests, [['GET', 'omit']])
  })
})

test('reconnect during a failed withdrawal schedules a single follow-up', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values, retry }) => {
    values.set(consentKey, 'denied')
    const started = Promise.withResolvers()
    const firstResponse = Promise.withResolvers()
    const methods = []
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      if (methods.length === 1) {
        started.resolve()
        return firstResponse.promise
      }
      return options.method === 'DELETE'
        ? new Response(null, { status: 204 })
        : Response.json(data)
    }
    const first = load('denied')
    await started.promise
    const followUp = retry()
    const duplicate = retry()
    firstResponse.resolve(new Response(null, { status: 503 }))
    assert.equal(await first, null)
    assert.deepEqual(await followUp, data)
    assert.deepEqual(await duplicate, data)
    assert.deepEqual(methods, ['DELETE', 'DELETE', 'GET'])
  })
})

test('a new grant supersedes a reconnect retry still waiting for withdrawal', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values, retry }) => {
    values.set(consentKey, 'denied')
    const started = Promise.withResolvers()
    const firstResponse = Promise.withResolvers()
    const methods = []
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      if (methods.length === 1) {
        started.resolve()
        return firstResponse.promise
      }
      return Response.json(data)
    }
    const first = load('denied')
    await started.promise
    const followUp = retry()
    values.set(consentKey, 'granted')
    const registration = load('granted')
    firstResponse.resolve(new Response(null, { status: 503 }))
    assert.equal(await first, null)
    assert.equal(await followUp, undefined)
    assert.deepEqual(await registration, data)
    assert.deepEqual(methods, ['DELETE', 'POST'])
  })
})

test('reconnect waits for a queued withdrawal even after the choice is cleared', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values, retry }) => {
    values.set(consentKey, 'denied')
    const readGate = Promise.withResolvers()
    const methods = []
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      if (methods.length === 1) await readGate.promise
      if (options.method === 'DELETE') {
        const status = methods.length === 2 ? 503 : 204
        return new Response(null, { status })
      }
      return Response.json(data)
    }
    const read = load(null)
    const withdrawal = load('denied')
    values.delete(consentKey)
    const readWithoutChoice = load(null)
    const followUp = retry()
    readGate.resolve()
    await read
    assert.equal(await withdrawal, null)
    await readWithoutChoice
    assert.deepEqual(await followUp, data)
    assert.deepEqual(methods, ['GET', 'DELETE', 'GET', 'DELETE', 'GET'])
  })
})

test('only confirmed, coordinated expiry survives a page load and a grant invalidates it', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values, reload, retry }) => {
    const key = 'portfolio-analytics-consent-v2'
    values.set(key, 'denied')
    globalThis.window.navigator = {
      locks: { request: (_, callback) => callback() },
    }
    const requests = []
    let fail = true
    globalThis.fetch = async (_, options) => {
      requests.push([options.method, options.credentials])
      if (options.method === 'DELETE')
        return new Response(null, { status: fail ? 503 : 204 })
      return Response.json(data)
    }
    assert.equal(await load('denied'), null)
    fail = false
    assert.deepEqual(await retry(), data)
    assert.deepEqual(await (await reload())('denied'), data)
    values.set(key, 'granted')
    assert.deepEqual(await (await reload())('granted'), data)
    values.set(key, 'denied')
    assert.deepEqual(await (await reload())('denied'), data)
    assert.deepEqual(requests, [
      ['DELETE', 'same-origin'],
      ['DELETE', 'same-origin'],
      ['GET', 'omit'],
      ['GET', 'omit'],
      ['POST', 'same-origin'],
      ['DELETE', 'same-origin'],
      ['GET', 'omit'],
    ])
  })
})

test('a grant superseded while waiting for the origin lock never sends POST', async () => {
  await withClient('leeeeeoy.xyz', async (load, { values }) => {
    const key = 'portfolio-analytics-consent-v2'
    values.set(key, 'granted')
    let enter
    globalThis.window.navigator = {
      locks: {
        request: (_, callback) =>
          new Promise((resolve) => {
            enter = () => resolve(callback())
          }),
      },
    }
    const methods = []
    globalThis.fetch = async (_, options) => {
      methods.push(options.method)
      return Response.json(data)
    }
    const pending = load('granted')
    await Promise.resolve()
    values.set(key, 'denied')
    enter()
    assert.deepEqual(await pending, data)
    assert.deepEqual(methods, ['GET'])
  })
})
