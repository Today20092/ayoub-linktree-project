import assert from 'node:assert/strict'
import test from 'node:test'

const origin = process.env.AUDIT_ORIGIN
assert.equal(
  origin,
  'https://ayoub-linktree-project-preview.ayoub-abedrabbo.workers.dev',
  'Verify preview bindings and migrations first, then set AUDIT_ORIGIN to the isolated preview Worker. See docs/agents/verification.md.',
)

test('public preview does not grant anonymous gallery management', async () => {
  for (const path of ['/admin/galleries/', '/api/admin/galleries/']) {
    const response = await fetch(new URL(path, origin), { redirect: 'manual' })
    assert.ok(
      [302, 303, 401, 403].includes(response.status),
      `${path}: ${response.status}`,
    )
  }
  assert.equal(
    (await fetch(new URL('/galleries/nonexistent-preview-check/', origin)))
      .status,
    404,
  )
})
