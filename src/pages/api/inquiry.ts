import type { APIRoute } from 'astro'
import { env } from 'cloudflare:workers'

import {
  MAX_INQUIRY_BODY_BYTES,
  submitInquiry,
  verifyTurnstile,
} from '@/lib/project-inquiry'
import { inquiryEmail } from '@/lib/service-offer'

export const prerender = false

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })

export const POST: APIRoute = async ({ request }) => {
  // TURNSTILE_SECRET_KEY is a Worker secret, so it is not in the generated Env.
  const { TURNSTILE_SECRET_KEY: secret } = env as Env & {
    TURNSTILE_SECRET_KEY?: string
  }
  // Fail closed: never send without the spam check.
  if (!secret || !env.EMAIL)
    return json(
      { error: `The form is unavailable. Email ${inquiryEmail}.` },
      503,
    )
  if (!request.headers.get('content-type')?.includes('application/json'))
    return json({ error: 'Invalid request.' }, 415)

  const text = await request.text()
  if (text.length > MAX_INQUIRY_BODY_BYTES)
    return json({ error: 'The message is too long.' }, 413)
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  const ip = request.headers.get('cf-connecting-ip')
  const { status, error } = await submitInquiry(body, {
    allowed: async () =>
      (await env.INQUIRY_RATE_LIMITER.limit({ key: ip ?? 'local-development' }))
        .success,
    human: (token) => verifyTurnstile(token, secret, ip),
    send: (message) => env.EMAIL.send(message),
  })
  return json(error ? { error } : { ok: true }, status)
}
