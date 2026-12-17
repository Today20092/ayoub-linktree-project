import assert from 'node:assert/strict'
import test from 'node:test'
import {
  eventPortraitOffer,
  eventPortraitPath,
  eventPortraitProofGalleryUrl,
} from './event-portrait-offer'
import { offerStructuredData } from './service-offer'

const origin = process.env.EVENT_PORTRAIT_TEST_ORIGIN
assert.ok(
  origin,
  'Set EVENT_PORTRAIT_TEST_ORIGIN to the running Astro dev server. See docs/agents/verification.md.',
)

test('rendered offer keeps pricing, contact and email-draft semantics', async () => {
  const status = await fetch(`${origin}/_astro/status`)
  assert.deepEqual(await status.json(), { ok: true })
  const response = await fetch(`${origin}/services/event-portraits/`)
  assert.equal(response.status, 200)
  const html = await response.text()
  const copy = html
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
  assert.match(copy, /gallery that updates within minutes/)
  assert.match(
    copy,
    /From \$400 · You host\. Your guests get the photos free\./,
  )
  assert.match(copy, /Guests can browse and download at no charge/)
  for (const [hours, price] of [
    ['1 hour', '400'],
    ['2 hours', '550'],
    ['3 hours', '700'],
    ['4 hours', '850'],
  ]) {
    const row = copy.split(hours + ' Planning pace:')[1]?.split('from $')[1]
    assert.equal(row?.split(' ')[0], price, hours)
  }
  assert.match(copy, /extra hour for \+\$150/)
  assert.match(copy, /Opens an email draft to Ayoub/)
  assert.match(copy, /does not reserve the date/)
  assert.match(html, /mailto:inquiry@ayoubabed\.xyz/)
  assert.doesNotMatch(html, /href="(?:tel|sms):/)
  assert.deepEqual(
    copy.match(/(?:without a |No )?\bbackdrop, flash, or lighting kit\./gi),
    [
      'without a backdrop, flash, or lighting kit.',
      'No backdrop, flash, or lighting kit.',
    ],
  )
  assert.match(copy, /Travel within 30 miles of Tampa included\./)
  assert.match(copy, /Ayoub Abedrabbo · Alpha Bravo Media/)
  assert.ok(html.includes('href="https://maps.app.goo.gl/7r3JFHfe32ubHtKa7"'))
  assert.match(copy, /Find us on Google Maps/)
  for (const proof of [
    eventPortraitProofGalleryUrl,
    '/portfolio/portraits/',
    '/portfolio/muslim-business-chamber-2026/',
  ]) {
    assert.ok(html.includes(`href="${proof}"`), proof)
  }
  assert.doesNotMatch(
    html,
    /FAQPage|Questions hosts ask|Dedicated event coverage|streetAddress/,
  )
  const scripts = [
    ...html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ]
  const graph = scripts
    .map((match) => JSON.parse(match[1]))
    .find((data) => data['@graph'])
  assert.ok(graph)
  assert.deepEqual(
    graph,
    offerStructuredData(
      eventPortraitOffer,
      'https://ayoubabed.xyz/services/event-portraits/',
    ),
  )
})

test('services directory links to event photography', async () => {
  const response = await fetch(origin + '/services/', { redirect: 'manual' })
  assert.equal(response.status, 200)
  assert.ok(
    (await response.text()).includes('href="' + eventPortraitPath + '"'),
  )
})
