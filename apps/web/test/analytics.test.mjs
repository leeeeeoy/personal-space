import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getSavedConsent,
  loadClarity,
  saveConsent,
  stopClarity,
  subscribeConsent,
} from '../src/analytics.ts'

const key = 'portfolio-analytics-consent-v2'

function withBrowser(run) {
  const originals = Object.fromEntries(
    ['window', 'document', 'localStorage'].map((name) => [
      name,
      Object.getOwnPropertyDescriptor(globalThis, name),
    ]),
  )
  const values = new Map()
  const scripts = []
  const storage = {
    getItem: (name) => values.get(name) ?? null,
    setItem: (name, value) => values.set(name, value),
    removeItem: (name) => values.delete(name),
  }
  const browser = Object.assign(new EventTarget(), {
    location: { hostname: 'leeeeeoy.xyz' },
  })
  for (const [name, value] of Object.entries({
    window: browser,
    localStorage: storage,
    document: {
      querySelector: () => scripts[0] ?? null,
      createElement: () => ({ dataset: {} }),
      head: { append: (script) => scripts.push(script) },
    },
  })) {
    Object.defineProperty(globalThis, name, { value, configurable: true })
  }
  browser.localStorage = storage
  try {
    run({ values, scripts, storage, browser })
  } finally {
    for (const [name, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor)
      else delete globalThis[name]
    }
  }
}

test('saved grants must be revocable; failed denial writes remove stale consent', () => {
  withBrowser(({ values, storage }) => {
    values.set(key, 'granted')
    assert.equal(getSavedConsent(), 'granted')
    storage.setItem = () => {
      throw new Error('quota')
    }
    assert.equal(getSavedConsent(), null)
    saveConsent('denied')
    assert.equal(values.has(key), false)
    storage.getItem = () => {
      throw new Error('storage blocked')
    }
    assert.equal(getSavedConsent(), null)
  })
})

test('Clarity is production only; withdrawal stops tracking and regrant reuses the script', () => {
  withBrowser(({ values, scripts, browser }) => {
    values.set(key, 'granted')
    browser.location.hostname = 'localhost'
    loadClarity()
    assert.equal(scripts.length, 0)
    browser.location.hostname = 'leeeeeoy.xyz'
    loadClarity()
    assert.equal(scripts.length, 1)
    assert.equal(scripts[0].src, 'https://www.clarity.ms/tag/xti7rw64s1')
    assert.deepEqual(browser.clarity.q, [
      ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }],
    ])
    const commands = []
    browser.clarity = (...args) => commands.push(args)
    stopClarity()
    loadClarity()
    assert.deepEqual(commands, [
      ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }],
      ['stop'],
      ['start'],
      ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }],
    ])
    assert.equal(scripts.length, 1)
  })
})

test('Clarity checks current consent before adding or restarting its script', () => {
  withBrowser(({ values, scripts, storage, browser }) => {
    values.set(key, 'denied')
    loadClarity()
    assert.equal(scripts.length, 0)
    values.set(key, 'granted')
    loadClarity()
    assert.equal(scripts.length, 1)
    const commands = []
    browser.clarity = (...args) => commands.push(args)
    values.set(key, 'denied')
    loadClarity()
    values.set(key, 'granted')
    storage.setItem = () => {
      throw new Error('storage blocked')
    }
    loadClarity()
    assert.deepEqual(commands, [])
  })
})

test('a denial saved during the storage write check takes precedence', () => {
  withBrowser(({ values, scripts, storage }) => {
    values.set(key, 'granted')
    const originalSet = storage.setItem
    storage.setItem = (name, value) => {
      originalSet(name, value)
      values.set(key, 'denied')
    }
    loadClarity()
    assert.equal(scripts.length, 0)
  })
})

test('storage changes and clearing synchronize consent; unrelated events and unmounted listeners do not', () => {
  withBrowser(({ values, storage, browser }) => {
    const choices = []
    const unsubscribe = subscribeConsent((consent) => choices.push(consent))
    const change = (changedKey, storageArea = storage) => {
      browser.dispatchEvent(
        Object.assign(new Event('storage'), { key: changedKey, storageArea }),
      )
    }
    values.set(key, 'denied')
    change('portfolio-theme')
    change(key, {})
    assert.deepEqual(choices, [])
    change(key)
    values.delete(key)
    change(null)
    values.set(key, 'granted')
    change(key)
    unsubscribe()
    values.set(key, 'denied')
    change(key)
    assert.deepEqual(choices, ['denied', null, 'granted'])
  })
})

test('persisted pageshow rereads consent and unsubscribe removes the restore listener', () => {
  withBrowser(({ values, browser }) => {
    const choices = []
    const unsubscribe = subscribeConsent((value) => choices.push(value))
    const show = (persisted) =>
      browser.dispatchEvent(Object.assign(new Event('pageshow'), { persisted }))
    values.set(key, 'denied')
    show(false)
    show(true)
    unsubscribe()
    show(true)
    assert.deepEqual(choices, ['denied'])
  })
})
