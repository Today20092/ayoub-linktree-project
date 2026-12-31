import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'

import {
  eventPortraitDescription,
  eventPortraitOffer,
  eventPortraitProofProjects,
  eventPortraitStartingPrices,
  eventPortraitTitle,
} from './event-portrait-offer'
import {
  inquiryEmail,
  mapsListingUrl,
  offerMarkdown,
  offerStructuredData,
} from './service-offer'

const eventPortraitMarkdownSection = (origin = 'https://ayoubabed.xyz') =>
  offerMarkdown(eventPortraitOffer, origin)
const eventPortraitStructuredData = (pageUrl: string) => {
  const [person, business, service] = offerStructuredData(
    eventPortraitOffer,
    pageUrl,
  )['@graph']
  return { person, business, service }
}

test('the public offer names the Tampa starting prices', () => {
  assert.equal(
    eventPortraitTitle,
    'Event photography in Tampa | Ayoub Abedrabbo.',
  )
  assert.match(eventPortraitDescription, /host pays/)
  assert.match(eventPortraitDescription, /no charge/)
  assert.match(eventPortraitDescription, /\$400/)
  // Search results truncate descriptions past about 155 characters.
  assert.ok(
    eventPortraitDescription.length <= 155,
    `${eventPortraitDescription.length} chars`,
  )
  assert.deepEqual(
    eventPortraitStartingPrices.map((option) => option.price),
    [400, 550, 700, 850],
  )
})

test('agent-readable copy states the offer and omits a street address', () => {
  const section = eventPortraitMarkdownSection()
  assert.match(section, /\$400/)
  assert.match(section, /\$850/)
  assert.match(section, /\$150/)
  assert.match(section, /Tampa/)
  assert.ok(section.includes(inquiryEmail))
  assert.doesNotMatch(section, /- Phone:|(?:tel|sms):/)
  assert.equal(section.includes('streetAddress'), false)
  assert.equal(section.includes('$300'), false)
  assert.match(section, /Guests do not pay/)
  assert.match(section, /Portrait sessions are included/)
  assert.match(section, /within minutes/)
})

test('agent-readable offer answers how to book without the page layout', () => {
  const section = eventPortraitMarkdownSection()
  assert.match(section, /Who: Ayoub Abedrabbo/)
  assert.match(section, /Travel within 30 miles of Tampa is included/)
  assert.match(section, /No backdrop, no flash, and no lighting kit/)
  assert.match(section, /Videography: custom quote/)
  assert.match(
    section,
    /coverage length, extra time, event date, venue, city, guest count, event type, name, phone, and email/,
  )
  assert.match(section, /mailto:inquiry@ayoubabed\.xyz/)
  assert.match(section, /does not reserve the date/)
  assert.match(section, /https:\/\/ayoubabed\.xyz\/galleries\/$/m)
  assert.doesNotMatch(section, /angel/i)
  assert.match(section, /https:\/\/ayoubabed\.xyz\/portfolio\/portraits\//)
  assert.equal(/FAQ|\$300|streetAddress/.test(section), false)
})

// Agent crawl smoke (#100): each answer a bot needs, in the plain-text copy.
test('agent-readable offer answers who, where, prices, payer, inquiry and Maps', () => {
  const section = eventPortraitMarkdownSection()
  for (const fact of [
    /Who: Ayoub Abedrabbo/,
    /Tampa, Florida/,
    /Starting prices: \$400 for 1 hour/,
    /The host books and pays/,
    /How to inquire/,
    /Google Maps: https:\/\/maps\.app\.goo\.gl\/7r3JFHfe32ubHtKa7/,
  ]) {
    assert.match(section, fact)
  }
})

test('structured data describes the visible service and each starting offer without a hidden FAQ', () => {
  const url = 'https://ayoubabed.xyz/services/event-portraits/'
  const data = eventPortraitStructuredData(url)
  assert.deepEqual(
    [data.person, data.business, data.service].map((node) => node['@type']),
    ['Person', 'ProfessionalService', 'Service'],
  )
  const { business, service } = data
  assert.equal(business.email, 'inquiry@ayoubabed.xyz')
  assert.equal('telephone' in business, false)
  assert.equal(JSON.stringify(data).includes('streetAddress'), false)
  assert.equal(service.name, 'Event photography')
  assert.equal(
    service.serviceType,
    'Event photography with portrait sessions and a live gallery',
  )
  assert.deepEqual(service.provider, {
    '@id': 'https://ayoubabed.xyz/#business',
  })
  const area = {
    '@type': 'GeoCircle',
    geoMidpoint: {
      '@type': 'GeoCoordinates',
      latitude: 27.9506,
      longitude: -82.4572,
    },
    geoRadius: 48280,
    description: 'Within 30 miles of Tampa, Florida',
  }
  assert.deepEqual(business.areaServed, area)
  assert.deepEqual(service.areaServed, area)
  assert.deepEqual(service.offers, [
    ...[
      ['1 hour', 400],
      ['2 hours', 550],
      ['3 hours', 700],
      ['4 hours', 850],
    ].map(([name, price]) => ({
      '@type': 'Offer',
      name,
      price,
      priceCurrency: 'USD',
      description: 'Starting price',
      url,
    })),
    {
      '@type': 'Offer',
      name: 'Extra hour',
      price: 150,
      priceCurrency: 'USD',
      description: 'Starting price for each extra hour',
      url,
    },
  ])
})

test('structured data links the live Google Maps listing', () => {
  const data = eventPortraitStructuredData(
    'https://ayoubabed.xyz/services/event-portraits/',
  )
  const { business } = data
  assert.equal(mapsListingUrl, 'https://maps.app.goo.gl/7r3JFHfe32ubHtKa7')
  assert.deepEqual(business.sameAs, [mapsListingUrl])
  assert.equal(
    business.hasMap,
    'https://www.google.com/maps?cid=7799557622400498050',
  )
})

test('proof projects are real portfolio entries that lead back to prices', async () => {
  assert.deepEqual([...eventPortraitProofProjects].sort(), [
    'bayaan-academy',
    'muslim-business-chamber-2026',
    'portraits',
  ])
  for (const id of eventPortraitProofProjects) {
    await readFile(new URL(`../content/portfolio/${id}.mdx`, import.meta.url))
  }
})
