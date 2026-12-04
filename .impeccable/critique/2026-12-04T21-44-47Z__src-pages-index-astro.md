---
target: homepage as portfolio
total_score: 21
max_score: 32
na_heuristics: 7,10
p0_count: 1
p1_count: 2
target_identity: "file:C:\\Users\\User\\.t3\\worktrees\\ayoub-linktree-project\\codex-portfolio-waft-re-b6c1a025e91695cf\\src\\pages\\index.astro"
target_fingerprint: 'sha256:ec7114458d819b1d7c22cc7ee293f064ef6642b5ce38e30168ec82d319878ea0'
target_path: "C:\\Users\\User\\.t3\\worktrees\\ayoub-linktree-project\\codex-portfolio-waft-re-b6c1a025e91695cf\\src\\pages\\index.astro"
timestamp: 2026-12-04T21-44-47Z
slug: src-pages-index-astro
---

# Homepage critique: does it work as a portfolio?

Score 21/32 (66%, Acceptable). Heuristics 7 and 10 n/a (portfolio).

| #   | Heuristic           | Score | Key issue                                                            |
| --- | ------------------- | ----- | -------------------------------------------------------------------- |
| 1   | System status       | 3     | Fade-ins leave blank card titles on fast scroll                      |
| 2   | Real world match    | 2     | "Digital media specialist"; no named services or "hire me"           |
| 3   | Control and freedom | 3     | /portfolio/ is a 404                                                 |
| 4   | Consistency         | 2     | Book button only on phone; software cards vanish under every filter  |
| 5   | Error prevention    | 3     | /portfolio/ trap                                                     |
| 6   | Recognition         | 3     | Small low-contrast category labels                                   |
| 7   | Flexibility         | n/a   | Portfolio                                                            |
| 8   | Minimalist design   | 2     | 22 equal cards, 13 social links, 6 payment links, ~13,900px on phone |
| 9   | Error recovery      | 3     | 404 page lacks contact/portfolio links                               |
| 10  | Help                | n/a   | Portfolio                                                            |

Priority issues:

- P0 No clear way to hire on desktop: hero CTA is a vCard for people met in person (HomeIntro.astro:90-94); Book is md:hidden (Header.astro:59).
- P1 Positioning line says "digital media specialist", not role + audience + services (HomeIntro.astro:48).
- P1 Work grid unedited: 22 equal cards; CSS columns (HomeWork.astro:55) read down columns so sort order doesn't control first row; first two cards share the same Ya Hala thumbnail.
- P2 Media and software blended but not bridged: software case studies sit in media grid with no filter; Technical work framed as a side interest.
- P3 Page ends on 13 social links and 6 payment links, not a "work with me" close.

Detector: CLI 0 findings; overlay low-contrast hits were all mid-fade false positives.
