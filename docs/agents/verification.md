# Verification by feature

Run `pnpm run verify` for website changes. It includes offline suites, Astro checks and a build. Use `ASTRO_LOCAL_BINDINGS=1` to match website CI. Live HTTP suites below run separately. Report commands, failures and any omitted checks with the missing prerequisite. Update this map when adding a suite.

| Change                         | Focused proof                                                                                                                                                                                                                                                                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public pages and shared UI     | Run `pnpm run test:ui`, `pnpm run test:structure` and `pnpm run test:design-system`. Open the affected route on phone and desktop widths, check light and dark themes, tab through controls and inspect console errors. See [local browser checks](../production-audit.md#focused-public-page-regression-checks).                         |
| Offers and discovery           | Run `pnpm run test:offers`. For event portraits, start Astro per [parallel work](parallel-work.md), set `EVENT_PORTRAIT_TEST_ORIGIN` to its origin without a trailing slash and run `pnpm run test:rendered`. Check the services link, pricing and email draft without sending.                                                           |
| Payments                       | Run `pnpm run test:offline` for the [payment host](../payments.md) rewrite, asset pass-through and indexing headers. Verify changed destination URLs without making a payment.                                                                                                                                                            |
| Galleries                      | Run `pnpm run test:galleries`, `pnpm run test:gallery-prune` and `pnpm run test:offline` for delivery. Use the Worker suites below for public browsing, access and image changes. Admin and upload testing requires verified isolated preview resources and migration checks per [deployment rules](../../AGENTS.md#deployment-workflow). |
| Face search and barber tracker | Run `pnpm run test:faces` or `pnpm run test:barber-tracker` and exercise the affected workflow per [face search](../sface-gallery-workflow.md) or [tracker](../barber-tracker.md).                                                                                                                                                        |
| Android                        | Follow [Android checks](../../android/README.md#github-builds-and-signing) and [CI](../../.github/workflows/android.yml). Report unit, lint, APK, emulator and physical-device results separately.                                                                                                                                        |
| Documentation only             | Format and check changed Markdown with Oxfmt. Verify paths and heading anchors.                                                                                                                                                                                                                                                           |

## Anonymous preview access

The local audit Worker allows local admin access. For the anonymous denial check, first verify isolated preview bindings and migrations per [deployment rules](../../AGENTS.md#deployment-workflow). In a separate shell set `AUDIT_ORIGIN` to the HTTPS preview origin in [the preview script](../../scripts/deploy-preview-worker.mjs) and run `pnpm run test:preview-access`. This checks the deployed preview only.

## Local Worker suites

Follow [isolated storage setup](../production-audit.md#build-and-isolated-storage). Use only the local audit configuration. Set `GALLERY_TEST_URL` and `AUDIT_ORIGIN` to the same loopback HTTP origin with an explicit port and no trailing slash. For a preview-origin build, set `AUDIT_SITE_ORIGIN` to its canonical origin.

- Run `pnpm run test:worker` on the migrated baseline before adding fixtures. This checks public pages, canonical URLs and gallery performance.
- Run `pnpm run test:pagination` with [local pagination fixtures](../production-audit.md#focused-public-page-regression-checks) and `GALLERY_PAGINATION_FIXTURES=1`. Verify unauthorized requests fail and credentials stay out of discovery.
- Run `pnpm run test:images` with [local image fixtures](../production-audit.md#optional-local-r2-and-image-transform-smoke-check), `GALLERY_IMAGE_FIXTURES=1` and `GALLERY_IMAGE_SLUG=image-test-published`. Verify resized variants and originals.

Use separate local state for each fixture set or remove fixtures as documented before switching suites. Never seed a remote database.
