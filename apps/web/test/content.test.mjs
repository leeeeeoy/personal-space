import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import vm from 'node:vm'

const translations = JSON.parse(
  await readFile(new URL('../src/content.json', import.meta.url), 'utf8'),
)
const content = translations.ko
const appSource = await readFile(
  new URL('../src/App.tsx', import.meta.url),
  'utf8',
)
const mainSource = await readFile(
  new URL('../src/main.tsx', import.meta.url),
  'utf8',
)
const notesPageSource = await readFile(
  new URL('../src/pages/NotesPage.tsx', import.meta.url),
  'utf8',
)
const notesSource = await readFile(
  new URL('../src/notes.ts', import.meta.url),
  'utf8',
)
const siteChromeSource = await readFile(
  new URL('../src/components/SiteChrome.tsx', import.meta.url),
  'utf8',
)
const htmlSource = await readFile(
  new URL('../index.html', import.meta.url),
  'utf8',
)
const stylesSource = await readFile(
  new URL('../src/styles.css', import.meta.url),
  'utf8',
)
const workerConfig = JSON.parse(
  await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'),
)
const robotsSource = await readFile(
  new URL('../public/robots.txt', import.meta.url),
  'utf8',
)
const sitemapSource = await readFile(
  new URL('../public/sitemap.xml', import.meta.url),
  'utf8',
)

test('public portfolio keeps approved links and excludes unapproved details', () => {
  assert.equal(content.profile.email, 'hoheho18@gmail.com')
  assert.deepEqual(
    content.profile.links.map(({ label }) => label),
    ['GitHub', 'Blog', 'LinkedIn'],
  )
  assert.deepEqual(
    content.experiences.map(({ website }) => website),
    [
      'https://clify.co.kr/',
      'https://www.seoulexchange.kr/',
      'https://www.dozn.co.kr/',
    ],
  )
  assert.match(siteChromeSource, /<dialog/)
  assert.match(siteChromeSource, /built-with-cloudflare\.svg/)
  assert.match(stylesSource, /github-invertocat-white\.svg/)
  assert.match(content.ui.architectureLegacy, /방문 합계.*API/)
  for (const locale of Object.values(translations)) {
    assert.equal(
      locale.editorial.role,
      'Software Engineer | Backend & Product Engineering',
    )
    const { caseCompanyId, cases } = locale.editorial
    assert.equal(caseCompanyId, 'simpatico')
    assert.ok(locale.experiences.some(({ id }) => id === caseCompanyId))
    assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
    for (const story of cases) {
      for (const key of ['decision', 'reasoning', 'observed', 'stack']) {
        assert.ok(story[key].trim(), story.id + '.' + key)
      }
    }
    assert.deepEqual(
      locale.experiences.map(({ id }) => id),
      ['simpatico', 'seoul-exchange', 'dozn'],
    )
    const [simpatico, seoul, dozn] = locale.experiences
    const work = ({ workGroups }) =>
      workGroups.flatMap(({ entries }) => entries)
    const reporting = work(simpatico).find(({ id }) => id === 'reporting')
    const kiosk = work(simpatico).find(({ id }) => id === 'fav')
    const workIds = locale.experiences.flatMap(work).map(({ id }) => id)
    assert.equal(new Set(workIds).size, workIds.length)
    for (const [groupId, expected] of [
      ['app-payments', ['clify-app', 'payment-retry']],
      ['release-logging', ['delivery', 'cloudwatch-logs']],
    ]) {
      const group = simpatico.workGroups.find(({ id }) => id === groupId)
      assert.deepEqual(
        group.entries.map(({ id }) => id),
        expected,
      )
    }
    assert.match(
      reporting.summary,
      /검사 당시의 팀|team each person belonged to on their assessment date/,
    )
    assert.match(
      reporting.summary,
      /인원이 적은 팀은 결과를 가(?:리|렸)|hid results for teams with too few participants/,
    )
    assert.match(kiosk.summary, /대기 중에만|only while idle/)
    assert.match(JSON.stringify(simpatico), /AWS Amplify/)
    assert.match(JSON.stringify(simpatico), /Fastlane.*Codemagic/)
    assert.match(
      work(seoul)[0].summary,
      /새 (?:Flutter )?앱|pre-release Flutter/,
    )
    assert.match(
      work(seoul)[0].summary,
      /같은 Android 기기|same Android device/,
    )
    assert.ok(locale.skillGroups[0].items.includes('SQL'))
    const delivery = locale.skillGroups.find(({ items }) =>
      items.includes('AWS Lambda'),
    )
    for (const technology of [
      'AWS',
      'AWS Lambda',
      'Amazon SQS',
      'Docker',
      'Cloudflare Workers',
      'Codemagic',
    ])
      assert.ok(delivery.items.includes(technology), technology)
    assert.match(work(dozn)[0].summary, /2022년 9월|September 2022/)
    assert.match(
      work(dozn)[1].summary,
      /필요하지 않은 코드 계층|layers of code the team no longer needed/,
    )
    assert.deepEqual(
      locale.projects.map(({ id }) => id),
      ['celebridog', 'tickie', 'cafein'],
    )
    const dog = locale.projects[0]
    assert.match(dog.highlights.join(' '), /WebP/)
    assert.doesNotMatch(JSON.stringify(dog), /10K\+|10,000|90%/)
    assert.doesNotMatch(work(seoul)[0].summary, /[0-9] MB|20%/)
    assert.ok(!dog.skills.includes('Supabase'))
    assert.match(locale.projects[1].description, /Supabase/)
    for (const project of locale.projects) {
      assert.match(project.image.src, /^https:\/\/assets\.leeeeeoy\.xyz\//)
      assert.ok(project.image.width > 0 && project.image.height > 0)
    }

    const serialized = JSON.stringify(locale)
    assert.doesNotMatch(serialized, /01[016789][-. ]?\d{3,4}[-. ]?\d{4}/)
    assert.deepEqual(serialized.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi), [
      'hoheho18@gmail.com',
    ])
    assert.doesNotMatch(
      serialized,
      /(?:\/Users\/|\/home\/)|https?:\/\/[^/\s]+\.(?:internal|local)\b/,
    )
    assert.doesNotMatch(serialized, /서울특별시\s+\S+구|상세\s?주소/)
  }
})

test('Clarity loads only after consent and only on production', async () => {
  const analyticsSource = await readFile(
    new URL('../src/analytics.ts', import.meta.url),
    'utf8',
  )
  assert.match(analyticsSource, /xti7rw64s1/)
  assert.match(analyticsSource, /leeeeeoy\.xyz/)
  assert.match(analyticsSource, /analytics_Storage: 'granted'/)
  assert.match(analyticsSource, /analytics_Storage: 'denied'/)
  assert.match(appSource, /if \(consent === 'granted'\) loadClarity\(\)/)
  assert.match(analyticsSource, /localStorage\.setItem\(CLARITY_CONSENT_KEY/)
})

test('theme follows the system preference and remembers an explicit choice', async () => {
  assert.match(htmlSource, /<script src="\/theme\.js"><\/script>/)
  const source = await readFile(
    new URL('../public/theme.js', import.meta.url),
    'utf8',
  )
  for (const [saved, systemDark, blocked, expected] of [
    ['dark', false, false, 'dark'],
    ['light', true, false, 'light'],
    ['invalid', true, false, 'dark'],
    ['dark', false, true, 'light'],
  ]) {
    const documentElement = { dataset: {}, style: {} }
    let themeColor
    vm.runInNewContext(source, {
      matchMedia: () => ({ matches: systemDark }),
      localStorage: {
        getItem() {
          if (blocked) throw new Error('blocked')
          return saved
        },
      },
      document: {
        documentElement,
        querySelector: () => ({
          setAttribute: (_, value) => {
            themeColor = value
          },
        }),
      },
    })
    assert.equal(documentElement.dataset.theme, expected)
    assert.equal(documentElement.style.colorScheme, expected)
    assert.equal(themeColor, expected === 'dark' ? '#090b0d' : '#eaebe7')
  }
  assert.match(appSource, /localStorage\.setItem\(THEME_KEY, nextTheme\)/)
  assert.match(stylesSource, /:root\[data-theme=['"]dark['"]\]/)
})

test('motion is progressive and respects reduced-motion preferences', () => {
  assert.match(appSource, /new IntersectionObserver/)
  assert.match(appSource, /observer\.unobserve\(entry\.target\)/)
  assert.match(notesPageSource, /data-reveal/)
  assert.match(stylesSource, /@keyframes hero-enter/)
  assert.match(stylesSource, /animation: none !important/)
  assert.match(
    stylesSource,
    /@media \(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\)/,
  )
  assert.match(stylesSource, /@media \(prefers-reduced-motion: reduce\)/)
})

test('engineering notes have list and detail routes without a router dependency', () => {
  assert.match(appSource, /window\.location\.pathname\.split\('\/'\)/)
  assert.match(appSource, /<NotesPage slug=\{noteSlug\}/)
  assert.match(notesPageSource, /localizedHref\(['"]\/notes\/['"]\)/)
  assert.match(notesPageSource, /ui\.notesCompatibility/)
  assert.match(notesPageSource, /localizedHref\(['"]\/lab\/['"]\)/)
  assert.match(notesPageSource, /notes\.find/)
  assert.match(
    notesPageSource,
    /localizedHref\(`\/notes\/\$\{item\.slug\}\/`\)/,
  )
  assert.match(notesSource, /id: 'Engineering'/)
  assert.match(notesSource, /id: 'Decision'/)
  assert.match(notesSource, /notes: Note\[\] = \[\]/)
  assert.match(notesPageSource, /noteCategories\.map/)
  assert.match(notesPageSource, /notes\.filter/)
  assert.equal(
    workerConfig.assets.not_found_handling,
    'single-page-application',
  )
  assert.equal(workerConfig.env, undefined)
})

test('section navigation shares native fragments and keeps legacy fragment routing', () => {
  for (const section of [
    'stories',
    'experience',
    'projects',
    'skills',
    'contact',
  ])
    assert.ok(siteChromeSource.includes(`href="#${section}"`))
  assert.match(appSource, /sessionStorage\.removeItem\(SCROLL_TARGET_KEY\)/)
  assert.match(appSource, /document\.getElementById\('content'\)\?\.focus\(\)/)
  assert.match(mainSource, /window\.addEventListener\('hashchange'/)
  assert.match(mainSource, /legacyPortfolioHref\(pathname, search, hash\)/)
})

test('social previews use the optimized R2 image', () => {
  assert.match(
    htmlSource,
    /https:\/\/assets\.leeeeeoy\.xyz\/portfolio-v2\/og\.jpg/,
  )
  assert.match(htmlSource, /property="og:image:width" content="1200"/)
  assert.match(htmlSource, /property="og:image:height" content="630"/)
  assert.match(htmlSource, /name="twitter:card" content="summary_large_image"/)
})

test('search metadata describes the portfolio and keeps it crawlable', () => {
  assert.match(htmlSource, /name="robots" content="max-image-preview:large"/)
  assert.match(htmlSource, /property="og:site_name" content="Yoel Jang"/)
  assert.match(htmlSource, /name="twitter:title"/)
  assert.match(htmlSource, /name="twitter:description"/)

  const structuredData = JSON.parse(
    htmlSource.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    )[1],
  )
  assert.deepEqual(
    structuredData['@graph'].map(({ '@type': type }) => type),
    ['WebSite', 'ProfilePage', 'Person'],
  )
  assert.equal(
    structuredData['@graph'][1].mainEntity['@id'],
    structuredData['@graph'][2]['@id'],
  )
  assert.match(robotsSource, /Sitemap: https:\/\/leeeeeoy\.xyz\/sitemap\.xml/)
  assert.match(sitemapSource, /<loc>https:\/\/leeeeeoy\.xyz\/<\/loc>/)
  for (const path of ['portfolio', 'lab', 'writing']) {
    assert.ok(
      sitemapSource.includes(`<loc>https://leeeeeoy.xyz/${path}/</loc>`),
    )
  }
  assert.equal(
    structuredData['@graph'][1].url,
    'https://leeeeeoy.xyz/portfolio/',
  )
})

test('legacy Flutter service worker retires without intercepting new app requests', async () => {
  const source = await readFile(
    new URL('../public/flutter_service_worker.js', import.meta.url),
    'utf8',
  )
  const handlers = new Map()
  let skipped = false
  let unregistered = false
  let navigated
  vm.runInNewContext(source, {
    console,
    self: {
      addEventListener: (name, handler) => handlers.set(name, handler),
      skipWaiting: () => {
        skipped = true
      },
      registration: {
        unregister: async () => {
          unregistered = true
        },
      },
      clients: {
        matchAll: async () => [
          {
            url: 'https://leeeeeoy.xyz/notes/?lang=en',
            navigate: (url) => {
              navigated = url
            },
          },
        ],
      },
    },
  })
  handlers.get('install')()
  let activation
  handlers.get('activate')({
    waitUntil: (work) => {
      activation = work
    },
  })
  await activation
  assert.equal(skipped, true)
  assert.equal(unregistered, true)
  assert.equal(navigated, 'https://leeeeeoy.xyz/notes/?lang=en')
  assert.equal(handlers.has('fetch'), false)
})
