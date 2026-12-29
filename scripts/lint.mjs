// Runs oxlint with type-aware rules. tsconfig.json registers the .astro content
// mapper, which tsrs only loads with --runExternalCode, and oxlint has no option
// for it, so oxlint gets a tsrs-lint wrapper that adds the flag. Without it every
// type-aware rule is skipped behind one "Invalid tsconfig" error.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const wrapper = fileURLToPath(
  new URL(
    process.platform === 'win32'
      ? './tsrs-lint-external.cmd'
      : './tsrs-lint-external',
    import.meta.url,
  ),
)
const oxlint = fileURLToPath(
  new URL('../node_modules/oxlint/bin/oxlint', import.meta.url),
)
const result = spawnSync(
  process.execPath,
  [
    oxlint,
    '--type-aware',
    '--deny-warnings',
    '--report-unused-disable-directives',
    ...process.argv.slice(2),
  ],
  {
    stdio: 'inherit',
    env: { ...process.env, OXLINT_TSGOLINT_PATH: wrapper },
  },
)
process.exit(result.status ?? 1)
