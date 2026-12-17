# Parallel work

Before starting, check the issue assignee, open PRs, running project threads and `git worktree list`. Claim an unassigned ticket using [the tracker workflow](issue-tracker.md) and recheck ownership. If another session owns it, coordinate a separate scope before editing. For work without a ticket, record the scope in the branch and thread. Compare changed paths before touching shared files.

Use [one host-managed worktree per task](../branch-workflow.md#everyday-work). Keep dependencies, Astro caches, `dist/`, Gradle outputs and local Wrangler state in that checkout. Never share a build directory or use another session's server for proof.

Run `pnpm astro dev status` from this worktree first. If it has no server, choose a free port with `pnpm run dev --port <port>` (add `--host` for phone access). The saved T3 shortcut requests 4325. Check the actual URL and PID with status and confirm `/_astro/status` returns `{"ok":true}` before using it. Give each local Worker its own HTTP and inspector ports too. Record the worktree and actual ports with the test results.

Stop only servers you started. For Astro, match the PID before running `pnpm astro dev stop` in that checkout. Remove only your own generated output once nothing uses it. Follow [merge cleanup](../branch-workflow.md#merging) and preserve uncommitted work.
