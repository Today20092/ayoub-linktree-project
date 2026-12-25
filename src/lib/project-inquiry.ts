// The project inquiry form's server side: what a valid inquiry is, the email
// it becomes, and the order of checks. src/pages/api/inquiry.ts supplies the
// Cloudflare bindings; ProjectInquiry.astro is the form.
import { inquiryEmail } from './service-offer'

// Sending domain onboarded in Cloudflare Email Service.
export const inquirySender = 'website@forms.ayoubabed.xyz'

// Public Turnstile site key, limited to ayoubabed.xyz. Its secret is the
// Worker secret TURNSTILE_SECRET_KEY.
export const turnstileSiteKey = '0x4AAAAAAHBtTTrxFDMuvU9k'
// Cloudflare's published always-pass key, for local development.
export const turnstileTestSiteKey = '1x00000000000000000000AA'

export const MAX_INQUIRY_BODY_BYTES = 20_000

export type Inquiry = {
  service: string
  client: string
  email: string
  brief: string
  extras: [label: string, value: string][]
}

export type InquiryMessage = {
  to: string
  from: { email: string; name: string }
  replyTo: string
  subject: string
  text: string
}

// One line, no control characters: these values reach email headers.
const line = (value: unknown, max: number) =>
  typeof value === 'string'
    ? value
        .replace(/\p{Cc}+/gu, ' ')
        .trim()
        .slice(0, max)
    : ''

const emailPattern = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[a-z]{2,}$/i

/** The inquiry, or the message to show the visitor. */
export function parseInquiry(body: unknown): Inquiry | string {
  if (typeof body !== 'object' || body === null) return 'Invalid request.'
  const input = body as Record<string, unknown>
  const service = line(input.service, 60)
  const client = line(input.client, 100)
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const brief =
    typeof input.brief === 'string' ? input.brief.trim().slice(0, 5000) : ''
  if (!service) return 'Choose a project type.'
  if (!client) return 'Enter your name.'
  if (email.length > 254 || !emailPattern.test(email))
    return 'Enter a valid email address.'
  if (!brief) return 'Describe your project.'
  const extras =
    typeof input.extras === 'object' && input.extras !== null
      ? Object.entries(input.extras)
          .slice(0, 6)
          .map(([label, value]): [string, string] => [
            line(label, 40),
            line(value, 200),
          ])
          .filter(([label, value]) => label && value)
      : []
  return { service, client, email, brief, extras }
}

export function inquiryMessage(inquiry: Inquiry): InquiryMessage {
  return {
    to: inquiryEmail,
    from: { email: inquirySender, name: 'ayoubabed.xyz' },
    replyTo: inquiry.email,
    subject: `${inquiry.service} inquiry from ${inquiry.client}`,
    text: [
      inquiry.brief,
      inquiry.extras.map(([label, value]) => `${label}: ${value}`).join('\n'),
      `${inquiry.client}\n${inquiry.email}`,
      'Sent from the form on ayoubabed.xyz. Reply to answer them.',
    ]
      .filter(Boolean)
      .join('\n\n'),
  }
}

export async function verifyTurnstile(
  token: string,
  secret: string,
  ip: string | null,
  fetcher: typeof fetch = fetch,
) {
  const form = new URLSearchParams({ secret, response: token })
  if (ip) form.set('remoteip', ip)
  try {
    const response = await fetcher(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      { method: 'POST', body: form },
    )
    const result = (await response.json()) as { success?: boolean }
    return result.success === true
  } catch {
    return false
  }
}

export type InquiryDeps = {
  /** False when this visitor is over the rate limit. */
  allowed: () => Promise<boolean>
  /** True when the Turnstile token is valid. */
  human: (token: string) => Promise<boolean>
  send: (message: InquiryMessage) => Promise<unknown>
}

/** Rate limit, validate, spam check, then send once. */
export async function submitInquiry(
  body: unknown,
  deps: InquiryDeps,
): Promise<{ status: number; error?: string }> {
  if (!(await deps.allowed()))
    return { status: 429, error: 'Too many messages. Try again in a minute.' }
  const inquiry = parseInquiry(body)
  if (typeof inquiry === 'string') return { status: 400, error: inquiry }
  const token = (body as { token?: unknown }).token
  if (typeof token !== 'string' || !token || !(await deps.human(token)))
    return { status: 403, error: 'The spam check failed. Please try again.' }
  try {
    await deps.send(inquiryMessage(inquiry))
  } catch {
    return { status: 502, error: 'The message could not be sent.' }
  }
  return { status: 200 }
}
