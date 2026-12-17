import assert from 'node:assert/strict'

const {
  GALLERY_TEST_URL,
  AUDIT_ORIGIN,
  GALLERY_IMAGE_SLUG,
  GALLERY_IMAGE_FIXTURES,
  GALLERY_PAGINATION_FIXTURES,
} = process.env
const suite = process.argv[2]
assert.ok(
  GALLERY_TEST_URL &&
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(GALLERY_TEST_URL),
  'Set GALLERY_TEST_URL to the isolated local Worker origin with a port. See docs/production-audit.md.',
)
if (suite === 'images') {
  assert.ok(
    GALLERY_IMAGE_FIXTURES === '1' &&
      GALLERY_IMAGE_SLUG === 'image-test-published',
    'Seed local image fixtures and set GALLERY_IMAGE_FIXTURES=1 and GALLERY_IMAGE_SLUG=image-test-published. See docs/production-audit.md.',
  )
} else if (suite === 'pagination') {
  assert.equal(
    GALLERY_PAGINATION_FIXTURES,
    '1',
    'Seed local pagination fixtures and set GALLERY_PAGINATION_FIXTURES=1. See docs/production-audit.md.',
  )
} else {
  assert.equal(
    AUDIT_ORIGIN,
    GALLERY_TEST_URL,
    'Set AUDIT_ORIGIN to the same local origin as GALLERY_TEST_URL.',
  )
}
