# Website content

## Homepage and link hub

The homepage opens with three lines (film, events, software), a short introduction to Ayoub, and one picture for each line. It shows a short software selection (`TechnicalWork compact`); `/portfolio/` lists everything, and its filters also show or hide that list. /connect/ is the digital business card for sharing profiles and saving contact details. /contact/ is for project inquiries.

Edit `src/data/site.yaml` for profile information, social and contact links, YouTube channels, and support links. `src/lib/site-config.ts` reads the configuration. `src/pages/index.astro` loads portfolio cards and lists the homepage bands in `src/components/sections/home/`.

For external brand marks, use `BrandIcon.astro` with the destination URL. The component uses monochrome SVG masks from [Peleda Favicons](https://github.com/peleda-app/favicons). Save the response from `https://favicons.page/mono/<domain>` as `src/assets/brands/<domain>.svg` to serve it locally. For multicolor artwork, save the `/color/<domain>` response as `<domain>.color.svg` in the same folder. Check the logo before saving. Domains without a local file use the hosted service. Keep the site's own portrait icons in `public/`.

The homepage shows six hand-picked projects, listed in `featuredSlugs` in `src/pages/index.astro`, and links to `/portfolio/`, which lists every project with filters. `src/lib/portfolio-cards.ts` builds the cards and the filter tags for both pages; a project can set `thumbnail` and `thumbnailAlt` when its card image should differ from `featuredImage`. The homepage footer links to `/payments/` instead of listing each support link. `src/components/WorkWithMe.astro` is the "Contact Ayoub" prompt on the homepage, `/portfolio/`, and every project page.

Run `pnpm run update:youtube` to refresh `src/data/latest-youtube-videos.json`. The updater uses cached data when YouTube cannot be reached. Portfolio videos are entered separately in each project's MDX frontmatter.

About, Contact, and Privacy have their own Astro pages under `src/pages/`; services are covered under [Service offers](#service-offers). Payment configuration and hostname routing are covered in [payments.md](payments.md).

## Service offers

Each bookable service is plain data shaped by `ServiceOffer` in `src/lib/service-offer.ts`: page path, **Starting prices** and extra prices (whole-dollar numbers), agent-readable facts, inquiry details, and proof links. Never type a price into a page; format it with `formatUsd`, and read the headline with `headlineStartingPrice(offer)`. The same module owns the single public inquiry address (`inquiryEmail`, `inquiry@ayoubabed.xyz`, used for every contact and inquiry link on the site), the Tampa `areaServed`, the Maps listing, and the shared Person and business JSON-LD entities (`/#person`, `/#business`). Pages reference them through `personEntity(site)` and `offerStructuredData(offer, pageUrl)`. `offerMarkdown(offer, origin)` renders an offer's section for `/index.md` and `/llms.txt`, and `offerMailto(offer, detail, body)` builds its email draft.

Current offers:

- Event photography: `/services/event-portraits/` (`src/pages/services/event-portraits.astro`, data in `src/lib/event-portrait-offer.ts`). It is public and indexable, included in the sitemap, and linked from Services and the shared footer as "Event photography". Portrait sessions and a gallery that updates within minutes are included; the host pays and guests receive photos at no charge. Starting prices are $400, $550, $700, and $850 for 1–4 hours, plus $150 for each extra hour. Coverage up to 8 hours and the listed extras receive a **Custom quote**. The inquiry form (`src/lib/event-portrait-inquiry.ts`) opens an email draft and does not reserve the date. There is no FAQ section or FAQ structured data. The contact page, each gallery page, and the **Proof projects** in `eventPortraitProofProjects` link to the hire page.
- Podcast production: `/services/podcast-production/` (`src/pages/services/podcast-production.astro`, data and price estimator in `src/lib/podcast-offer.ts`, interactive pricing in `src/components/PodcastPricing.tsx`). Starting prices are $450, $750, and $1,000 per episode. The estimator opens an email draft to the inquiry address.
- Consulting calls: `/services/consulting-calls/` (`src/pages/services/consulting-calls.astro`, data in `src/lib/consulting-offer.ts`). Paid one-to-one video calls: $50 for 30 minutes and $90 for 60 minutes. The project inquiry form is the booking. Ayoub confirms a time by email and sends a payment link; there is no calendar or payment integration. Linked from the homepage, Services and Contact. alphabravomedia.co links here and shows no prices of its own.

### Project inquiry form

`src/components/ProjectInquiry.astro` (Contact, video, web and consulting pages) posts to `src/pages/api/inquiry.ts`, which emails the inquiry to `inquiryEmail` with the visitor as Reply-To. The rules live in `src/lib/project-inquiry.ts`: rate limit, validation, Cloudflare Turnstile spam check, then one send. The form keeps an email draft as the fallback when sending fails.

Production needs, all in the Cloudflare account already:

- The `EMAIL` binding (`send_email` in `wrangler.jsonc`), limited to the sender `website@forms.ayoubabed.xyz` and the inquiry address. `forms.ayoubabed.xyz` is the onboarded Email Service sending domain; the main domain's mail records are not involved.
- The Worker secret `TURNSTILE_SECRET_KEY` for the Turnstile widget "ayoubabed.xyz inquiry". Its public site key is in `project-inquiry.ts`. Without the secret or the binding the endpoint answers 503 and sends nothing.
- The `INQUIRY_RATE_LIMITER` binding: 5 sends a minute for each address.

Locally, `astro dev` uses Turnstile's always-pass test site key. To exercise the endpoint, put Cloudflare's published test secret in the ignored `.dev.vars` as `TURNSTILE_SECRET_KEY`; the local email binding logs the message instead of sending it.

Pages get the site share image (`site.ogImage` and its size, type, and alt in `src/data/site.yaml`) from `BaseLayout` automatically; pass `ogImage` (plus its dimensions) only for a distinct image. Gallery, upload, and admin pages pass `privatePage` to `BaseLayout`, which sets noindex, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, and disables analytics (`src/lib/private-page.ts`). The hand-written photo share stub calls `applyPrivatePageHeaders` directly.

The services directory (`src/components/sections/services/ServiceStage.astro`) links to podcasts, event photography, video production and web development; consulting calls are a text link under it. Its photos, captions and one-line descriptions live in `service-stage-offers.ts` beside it; podcast and event starting prices come from the offer data. Podcast plans can be shared through the estimator URL.

`/index.md` and `/llms.txt` are generated by `homepageMarkdown` and `llmsText` in `src/lib/discovery.ts` from `siteConfig` and each offer's Markdown section; there is no static copy to keep in sync. They omit street addresses and phone numbers, and list the Alpha Bravo Media Google Maps listing. Run `pnpm run test:offers` after changing an offer.

To add a service:

1. Create `src/lib/<service>-offer.ts` exporting a `ServiceOffer` (and any page-specific data), with prices as numbers.
2. Add the offer to `serviceOffers` in `src/lib/discovery.ts` so it appears in `/index.md` and `/llms.txt`.
3. Build the page under `src/pages/services/`, passing `offerStructuredData(offer, canonicalUrl)` to `BaseLayout`, and add it to the sitemap and navigation.
4. Extend `src/lib/discovery.test.ts` if the output needs new assertions, then run `pnpm run verify`.

## Portfolio case studies

The live proof gallery on the event photography page deliberately links to its public production URL, including from local and preview builds. The Markdown discovery endpoints preserve that delivery URL while rebasing navigation to their own site origin. Gallery continuation titles include the page number and their descriptions include the visible photo range. Primary navigation is visibly underlined, with a stronger current-page treatment.

Measured hero-image candidates use responsive head preloads whose URLs, quality, crop, `srcset` and `sizes` match the rendered Astro image. The homepage hint applies only at desktop/tablet widths. Uploaded R2 images retain the existing eager/high-priority custom optimizer path rather than using an incompatible Astro asset preload.

Each project has an MDX file in `src/content/portfolio/`. `src/content.config.ts` validates the fields, and `src/pages/portfolio/[slug].astro` renders the shared layout. Consult the schema and template for supported fields.

To add a case study:

1. Copy `src/content/portfolio/PROJECT_TEMPLATE.mdx.example` to a lowercase, hyphenated `.mdx` filename in the same folder.
2. Fill in its frontmatter and write the case study below it. Choose its display order using existing projects as a reference.
3. Put local media in `src/assets/client-work/` and reference it relative to the MDX file, such as `../../assets/client-work/example.webp`.
4. Format the changed file and run `pnpm run verify`.
5. Check the `/portfolio/` card (and the homepage card, if the project is in `featuredSlugs`) and the `/portfolio/<filename>/` page, including images, links, and mobile layout.

The filename determines the route slug. Preserve existing slugs, or add redirects when a URL change is intended. Edit the MDX file for one project's content; edit the shared template when the change applies to every case study.

Project pages introduce the title, summary, and role before the main media, followed by selected visuals or a link to the separate event gallery. Process, deliverables, credits, equipment, and supporting videos follow. Long stories with at least four level-two headings receive links to the work, results (when the story has a results heading) or delivery, and process. These anchors are generated from the content and shared sections; no per-project navigation configuration is needed.

Write past engagements in the past tense and bound channel-wide or "every episode" claims to the period actually covered. Analytics need a reporting window and scope; do not imply that channel-wide results are attributable only to Ayoub's work. Use each video's actual label, distinguish production roles from collaborators' editorial work, and keep runtime in the story rather than treating it as a project duration.

The portfolio was migrated from a TypeScript array to content collections. Keep MDX as its content source. AlphaBravoMedia links to the business website, and its old portfolio URL redirects through `src/pages/portfolio/alphabravomedia.astro` and `public/_redirects`.

## Images and styles

### Gallery browsing

Gallery sort and layout controls use Cnippet's `@cnippet/toggle-group` and
`@cnippet/toggle`, retrieved through the shadcn CLI on November 7, 2026 from
`https://ui.cnippet.dev/r/{name}.json`. Cnippet identifies its collection as
[MIT licensed](https://ui.cnippet.dev/). The original gallery controls have since been migrated to UI SDK with the other shared primitives. Use the `ui-sdk-rhea` style in `components.json` for new shadcn components. Keep `@layer ui-sdk` before the Tailwind imports in `src/styles.css` and use the local `@/lib/utils` helper for class merging.
Local adaptations use the site's semantic colors, 44px control heights, and
the existing gallery events for remembered layout and asynchronous ordering.

Photo order stays visible beside the photo count. **View** is an inline disclosure
containing **Natural layout**, Grid, and photo-size controls. Galleries open in
Natural layout, two columns wide on phones and five on larger screens, unless the
visitor saved another choice. It keeps original photo proportions; the stored value
remains `masonry` for preference compatibility.
The View button stays in the same place when options expand below it, exposes
its expanded state and panel relationship, and retains focus on activation.
Escape closes the disclosure and returns focus to View.

Thumbnail favorites use a 32px visible circle inside a 44px tap target at the
default text size. A filled heart identifies a favorite. Selecting photos opens
a fixed action bar with Favorites, **Download selected**, Clear, and the note
**Saved on this device**. The bar respects the safe area and its
measured height reserves bottom space for scrolling and keyboard focus. Clearing
the selection returns focus to the gallery controls. Download selected prepares
the same favorites ZIP as before; **Download all photos** still includes the whole gallery.

The viewer uses a dedicated dark image surface in either site theme. On phones,
previous/next controls sit below the image so the photograph can use the full
width; save, share, favorite, and close controls remain at the top. **Save photo**
keeps its visible label on phones as well as desktop.
The heading and breadcrumb are kept compact to bring photographs closer to the
start of the page. Favorites stay visible on touch devices and when selected
or keyboard focused on desktop. As before, dense views keep favorite controls
in the photograph viewer so they do not cover small thumbnails.

**Oldest** starts at the first batch; **Newest** starts at the last batch and
loads older photos below it. Changing order starts a new browsing range at that
end of the gallery. Order changes made during a filter take effect when returning
to normal browsing; ranked selfie results retain their match order.

Public event galleries initially render up to 40 photos. JavaScript automatically appends the next Astro-rendered batch before the visitor reaches the bottom, with a visible loading status and **Load more photos** or retry fallback. Numbered links remain available without JavaScript and to crawlers; shared photo links open their containing batch and offer **Load earlier photos**, preserving the visible position when prepending. Browser history retains the loaded range and scroll position without storing viewing tokens. Grid/Natural layout views, photo order within loaded sections, and photo-size controls scroll with the page. Layout and density are remembered per gallery in the current browser. Favorites are also stored in that browser; they are not synchronized between devices. **Favorites** loads favorites from every batch and filters viewer navigation. Selfie results likewise load matches across the whole gallery, in match order; the viewer retains gallery-wide navigation. **Show all photos** or **Show loaded photos** restores every previously appended normal photo. Ordinary page navigation resets transient filters while preserving favorites and layout. Starting a selfie search leaves the favorites view; opening favorites clears the selfie search. Failed batch or filter loading preserves existing photos and offers retry; automatic loading pauses after a failed batch.

The photo viewer exposes **Save photo** directly. **Download all photos** sits above the grid and downloads every gallery photo, regardless of favorites or selfie-search filters; the selected-photo action includes the selection count. It uses a prebuilt ZIP when configured; otherwise, the browser prepares a ZIP with progress and retry feedback, just as it does for favorites. Keep the page open while preparing a download. These browser-generated ZIPs use device memory; large galleries on limited-memory devices may need a prebuilt archive through `downloadAllUrl`. Successful preparation closes the progress dialog and shows a short confirmation. Support remains an optional link rather than a tipping dialog.

Uploaded-photo thumbnails use responsive WebP candidates through the existing `/_image/` endpoint. The shared gallery template uses Astro's `Image` component with an explicit `srcset` for dynamic R2 URLs. The viewer and downloads retain the original gallery image URL. Legacy remote images keep the established Astro optimization path without redundant `picture` wrappers. Hidden face-match badges are included only when the gallery supports selfie search.

### Content assets

Local content images belong in `src/assets/`, with portfolio media under `client-work/`. Content collection images use Astro's `image()` schema helper and the `Image` component. Imported logos and interface images also exist in `src/image/`.

Card and portfolio images bound their fallback `src` dimensions as well as their responsive candidates, so clients without `srcset` support do not download the full source. Preserve aspect ratios when setting explicit width and height; original gallery files remain available through the viewer and download links.

Use `public/` for files served unchanged, such as favicons, the web manifest, contact cards, redirects, and crawler files. Event photos uploaded through the dashboard or app belong in R2; see [gallery infrastructure](interactive-event-galleries.md).

`public/AGENTS.md` contains public website reading guidance, separate from repository
agent instructions. `public/.well-known/security.txt` directs security reports to
the published contact email without promising a response time or reward. Review its
contact details and renew its expiry before October 1, 2027.

`src/tokens.css` defines shared color and theme tokens; `src/styles.css` imports them and contains shared typography and component styles. Read [the design system](design-system.md) before changing colors, themes, or layout. Adjust `.typeset-portfolio` for case-study spacing. Extra blank lines in MDX do not control rendered spacing. Check both light and dark themes after styling changes.

Use `text-link` for readable green text and navigation; reserve primary colors for action fills and their paired foreground. Shared body text can wrap long URLs and email addresses. Badges grow and wrap rather than forcing a single fixed-height line. Portfolio table links have at least 24px-tall hit areas. Preserve these rules under enlarged text and spacing overrides; contain two-dimensional calendar scrolling locally. The photography offer describes about 20 portrait sessions per hour for every coverage duration, as a planning estimate rather than a cap.

## Deployment watch paths

Cloudflare Build watch paths are dashboard settings, not Wrangler configuration. Documentation-only paths can be excluded there to avoid unnecessary builds. Keep content under `src/`, public assets, scripts, dependency manifests, and build configuration included. A blanket `*.md` exclusion can miss website content.

For release commands and preview/production boundaries, use the [root README](../README.md#releases-and-deployment) and [AGENTS.md](../AGENTS.md).

## Adding a public page

Every static public page is one entry in `publicRoutes` in `src/lib/public-routes.ts`. The header, footer, `/sitemap.xml`, the public page cache allowlist (`src/lib/public-delivery.ts`), and the key pages in `/llms.txt` all read it; do not list a path anywhere else. Service entries take `path` and `label` from their offer data.

1. Create the page under `src/pages/`, then add one entry. Pass its `nav` key as `activeNav` to `BaseLayout`.
2. Flags: `nav` adds a header link (and is the `activeNav` key); `footer` adds a footer link; `sitemap` lists it in the sitemap; `cache` gives it the public page `Cache-Control`; `keyPage` lists it, with a description, in `/llms.txt`.
3. Entries appear in registry order, so that is the header order.

Dynamic routes (portfolio entries, galleries) are still generated where they are served. `src/lib/public-routes.test.ts` (part of `pnpm run test:offers`) fails when a static `.astro` page is neither registered nor excluded, or an entry has no page file. Intentionally excluded: the 404 page, the `/portfolio/alphabravomedia/` redirect, the payments host page, `[param]` pages, and the `admin` and `api` trees. Add a new exclusion to the test with a reason.
