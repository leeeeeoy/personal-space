import { getSavedConsent, type Consent } from './analytics'

export type VisitStats = {
  today: number
  total: number
  day: string
  since: string | null
  timezone: string
}
const cookieLock = 'portfolio-visit-cookie'
const clearedKey = 'portfolio-visit-cookie-cleared-v1'
let previousConsent: Consent | null | undefined
let latest: Promise<VisitStats | null> | undefined
let queue: Promise<unknown> = Promise.resolve()
let withdrawalPending = false

function request(method: 'GET' | 'POST' | 'DELETE') {
  return fetch('/api/visits', {
    method,
    credentials: method === 'GET' ? 'omit' : 'same-origin',
    headers: method === 'POST' ? { 'X-Visit-Consent': 'granted' } : {},
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  })
}

async function totals(response: Response) {
  if (!response.ok) return null
  const value = (await response.json()) as VisitStats
  if (
    !Number.isSafeInteger(value.today) ||
    !Number.isSafeInteger(value.total) ||
    value.today < 0 ||
    value.total < value.today ||
    value.timezone !== 'Asia/Seoul' ||
    (value.since !== null &&
      (typeof value.since !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value.since))) ||
    typeof value.day !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.day)
  )
    return null
  return value
}

function alreadyCleared() {
  try {
    return localStorage.getItem(clearedKey) === '1'
  } catch {
    return false
  }
}

async function updateCookie(consent: Consent, coordinated: boolean) {
  if (consent === 'granted') {
    if (previousConsent !== 'granted') return totals(await request('GET'))

    try {
      // A POST can set the cookie even if its response cannot be read.
      localStorage.removeItem(clearedKey)
    } catch {
      return totals(await request('GET'))
    }
    if (getSavedConsent() !== 'granted') return totals(await request('GET'))
    withdrawalPending = false
    return totals(await request('POST'))
  }

  if (previousConsent === 'granted' || getSavedConsent() === 'granted') {
    // Another tab may have changed its choice while this request was queued.
    withdrawalPending = false
    return totals(await request('GET'))
  }
  if (!coordinated || !alreadyCleared()) {
    withdrawalPending = true
    if (!(await request('DELETE')).ok) return null
    if (coordinated) {
      try {
        localStorage.setItem(clearedKey, '1')
      } catch {
        // The next document conservatively repeats the confirmed expiry.
      }
    }
  }
  withdrawalPending = false
  return totals(await request('GET'))
}

export function loadVisitStats(consent: Consent | null) {
  if (
    !['leeeeeoy.xyz', 'localhost', '127.0.0.1'].includes(
      window.location.hostname,
    )
  )
    return Promise.resolve(null)
  if (latest && previousConsent === consent) return latest
  previousConsent = consent
  const pending = queue
    .then(async () => {
      if (consent === null) return totals(await request('GET'))
      // The document queue preserves order, and the origin lock covers other tabs.
      const locks = window.navigator?.locks
      return locks
        ? locks.request(cookieLock, () => updateCookie(consent, true))
        : updateCookie(consent, false)
    })
    .catch(() => null)
  latest = queue = pending
  void pending.then((value) => {
    if (value === null && latest === pending) latest = undefined
  })
  return pending
}

export async function retryVisitWithdrawal() {
  // Reconnect can precede the failure of the withdrawal already in the queue.
  await latest
  if (
    withdrawalPending &&
    previousConsent !== 'granted' &&
    getSavedConsent() !== 'granted'
  )
    return loadVisitStats('denied')
}
