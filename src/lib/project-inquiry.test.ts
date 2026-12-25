import assert from 'node:assert/strict'
import test from 'node:test'

import {
  inquirySender,
  parseInquiry,
  submitInquiry,
  verifyTurnstile,
  type InquiryMessage,
} from './project-inquiry'
import { inquiryEmail } from './service-offer'

const valid = {
  service: 'Consulting calls',
  client: 'Sam Lee',
  email: 'sam@example.com',
  brief: 'Help me pick a microphone.\nI record in a small room.',
  extras: { 'Times that suit you': 'Weekday evenings', Budget: '' },
  token: 'token',
}

function deps(overrides: { allowed?: boolean; human?: boolean } = {}) {
  const sent: InquiryMessage[] = []
  return {
    sent,
    allowed: async () => overrides.allowed ?? true,
    human: async () => overrides.human ?? true,
    send: async (message: InquiryMessage) => void sent.push(message),
  }
}

test('a valid inquiry is sent once, with the visitor as Reply-To', async () => {
  const d = deps()
  assert.deepEqual(await submitInquiry(valid, d), { status: 200 })
  assert.equal(d.sent.length, 1)
  const [message] = d.sent
  assert.equal(message.to, inquiryEmail)
  assert.equal(message.from.email, inquirySender)
  assert.equal(message.replyTo, 'sam@example.com')
  assert.equal(message.subject, 'Consulting calls inquiry from Sam Lee')
  assert.match(message.text, /small room/)
  assert.match(message.text, /Times that suit you: Weekday evenings/)
  assert.doesNotMatch(message.text, /Budget/)
})

test('missing or invalid fields are refused before the spam check', async () => {
  for (const bad of [
    { ...valid, email: '' },
    { ...valid, email: 'sam@example' },
    { ...valid, email: 'sam@example.com\nBcc: x@example.com' },
    { ...valid, email: 'Sam <sam@example.com>' },
    { ...valid, client: '  ' },
    { ...valid, brief: '' },
    { ...valid, service: undefined },
    null,
    'text',
  ]) {
    const d = deps()
    d.human = async () => assert.fail('spam check ran on invalid input')
    assert.equal((await submitInquiry(bad, d)).status, 400)
    assert.equal(d.sent.length, 0)
  }
})

test('header values are kept on one line', () => {
  const inquiry = parseInquiry({
    ...valid,
    client: 'Sam\r\nBcc: x@example.com',
  })
  assert.equal(typeof inquiry, 'object')
  assert.equal((inquiry as { client: string }).client, 'Sam Bcc: x@example.com')
})

test('a failed or missing spam check sends nothing', async () => {
  const failed = deps({ human: false })
  assert.equal((await submitInquiry(valid, failed)).status, 403)
  const missing = deps()
  assert.equal(
    (await submitInquiry({ ...valid, token: '' }, missing)).status,
    403,
  )
  assert.equal(failed.sent.length + missing.sent.length, 0)
})

test('a rate-limited visitor sends nothing', async () => {
  const d = deps({ allowed: false })
  assert.equal((await submitInquiry(valid, d)).status, 429)
  assert.equal(d.sent.length, 0)
})

test('a send failure is reported, not hidden', async () => {
  const d = deps()
  d.send = async () => {
    throw new Error('E_SENDER_DOMAIN_NOT_AVAILABLE')
  }
  assert.equal((await submitInquiry(valid, d)).status, 502)
})

test('Turnstile passes only on success: true', async () => {
  const reply = (body: unknown) =>
    (async (_url: unknown, init?: RequestInit) => {
      const form = init?.body as URLSearchParams
      assert.equal(form.get('secret'), 'secret')
      assert.equal(form.get('response'), 'token')
      return Response.json(body)
    }) as typeof fetch
  assert.equal(
    await verifyTurnstile('token', 'secret', null, reply({ success: true })),
    true,
  )
  assert.equal(
    await verifyTurnstile('token', 'secret', null, reply({ success: false })),
    false,
  )
  const offline = (async () => {
    throw new Error('offline')
  }) as typeof fetch
  assert.equal(await verifyTurnstile('token', 'secret', null, offline), false)
})
