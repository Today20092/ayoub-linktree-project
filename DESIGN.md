# Design

Durable visual decisions for the website. Product truth lives in [PRODUCT.md](PRODUCT.md); one-route strategy lives in surface briefs under `.impeccable/`. This file records the incumbent world that the code already ships. It does not introduce a new brand.

## World

A cinematic personal portfolio. Pair a widescreen interview still with real software screenshots. Lead with the work, then offer quick contact actions. Use the same cool dark backgrounds, seafoam accents and Jakarta typography throughout. Gallery controls keep their existing placement. Dark is the initial theme, with Light and System available.

## Tokens

Source: `src/styles.css` (shadcn tokens, OKLCH).

- Ground: `--background` white (light) / charcoal (dark).
- Ink: `--foreground`; secondary text `--muted-foreground` only. Do not use grey text on photos.
- Accent: `--primary` deep teal in light mode and seafoam in dark mode. Use it for the primary action and inline links only. Never use it for a decorative fill or section background.
- Status and overlays: colour tokens live in `src/tokens.css` and are listed in [the design system](docs/design-system.md). Use `--success` for confirmations (a check icon, not a fill) and `--scrim` / `--scrim-foreground` for scrims and controls over photo or video (black in both themes on purpose; e.g. `bg-scrim/80`). Never write `text-seafoam-*`, `bg-black`, `text-white`, or raw `rgb()`/hex in components; `pnpm run check:design-system` enforces this.
- Surfaces: `--muted` for quiet rows and selected-state fills. `--border` for hairlines.
- Radius: `--radius` 0.5rem. Photos use `rounded-2xl` (`rounded-sm` for the editorial photos on the event photography page); controls use `rounded-xl`.

## Type

- Two heading roles, each defined once in `src/styles.css` or a layout module:
  - PageHeader uses semibold type and 1.12 line height. Portfolio and prose headings use `font-heading` (Plus Jakarta Sans), `font-extrabold`, `tracking-tight`, `text-balance`. The homepage uses a medium three-line headline, one line for each photo below it.
  - Marketing display headings (service pages, via `display-hero` for the h1 and `ServiceSection` for h2): Plus Jakarta Sans medium with tight tracking, plus an optional italic accent line written as `<em>` inside the heading. Never restyle headings or `em` in page CSS.
- Eyebrow labels: the `eyebrow` utility (`text-xs`, semibold, tracked, uppercase, muted). Add the margin at the call site.
- Body and UI: `font-sans` (Plus Jakarta Sans). It is the incumbent face; keep it.
- Prices: body face, `font-bold tabular-nums`, so the columns align.
- Scale steps in use: `text-sm`, `text-base`, `text-lg`, `text-2xl/3xl` for section headings, and `text-4xl/5xl/6xl` for page h1. Do not add steps between them.

## Components

Use the installed shadcn primitives in `src/components/ui/`: `button` (`buttonVariants`), `separator`, `card`, `badge`, `accordion`, and the others already in that folder. Do not add a registry until the registry decision is made (#93).

### Use these, not hand-rolled classes

- Page layout, from `src/components/layout/`:
  - `PageContainer` is the page's `<main id="main-content">`. `width="narrow"` (default) is prose width with its own vertical padding (about, contact, privacy, 404); `width="wide"` is the 1280px service and admin width, where sections own their padding. Use `width="portfolio"` for the homepage, portfolio grid and project details. Preserve `data-motion-home` on the homepage. Pass only extra layout through `class`.
  - `PageHeader` renders the eyebrow, the page's `<h1>` (`title` prop), and a lead paragraph (`slot="lead"`). Other content goes in the default slot; attributes such as `data-reveal` and `class` go on the `<header>`.
  - Use `ServiceHero` for a two-column service introduction. Supply `eyebrow` and `titleId` to label the section with its single h1. Provide `title`, `lead`, `actions` and `media` slots. Keep the figure and caption together in `media`, and put pricing notes or badges in the default slot.
  - `ServiceSection` is a numbered service-page section: `eyebrow`, `titleId`, optional `id` (adds `scroll-mt-24`), `layout="stack" | "split"`, `stickyIntro`. Slots: `title` (wrap the accent line in `<em>`), `lead`, and the default content slot. Separate sections with `<Separator />`.
  - Compose a page from these. A page `<style>` block is for something genuinely unique to that page, never standard structure, and must not repeat a utility already in the markup (page CSS is unlayered and beats Tailwind utilities).
- Long-form prose (privacy, MDX): `class="typeset"` from `src/typeset.css`. The Tailwind typography plugin is not installed, so `prose` classes do nothing.
- Text links: `class="link"` (accent) or `class="link-quiet"` (inherits colour), defined once in `src/styles.css`. Add only layout (`inline-flex min-h-11 items-center`) and weight.
- Buttons and button-looking links: `buttonVariants({ variant, size })` from `@/components/ui/button`.
- Choosing one of several: React uses `ToggleGroup`. In `.astro`, use a `role="group"` with `aria-label` of `buttonVariants({ variant: 'outline' })` buttons toggling `aria-pressed` (the outline variant styles the pressed state in both themes), or native radios in a `<fieldset>` with `<legend>` when the choice submits with a form (see the coverage picker in `services/event-portraits.astro`). Never mirror one choice in two controls.
- Text fields in `.astro`: `inputClassName` from `@/components/ui/input`.
- Focus is `focus-visible:ring-*` with `ring-ring`, never `outline-*`.

## Imagery

- Use only real proof from the repo: `src/assets/portraits/`, the portfolio collection, and the authorized remote event hosts.
- Always use `<Image />` from `astro:assets`.
- Each image needs a caption that names the real event and links to its proof (gallery or portfolio piece).
- No stock photos, gradients over photos, glass, or icon tiles standing in for proof.

## Motion

Keep motion minimal. The homepage and portfolio allow a brief viewfinder entrance, a subtle scroll-linked crop on project images, shared photo transitions and spring feedback. Keep the work visible throughout. Respect `prefers-reduced-motion` and `?motion=off`. Persuade pages do not use scroll-jacking or walkthrough animation.

The services page uses a photo stage (`ServiceStage`): the service list drives one large photo that runs to the screen edge, with a wipe, the viewfinder and a glow taken from the photo. The glow uses `mix-blend-mode: screen` so it only adds light and disappears in the light theme. Keep it clear of text; bright photos can drop caption contrast below 4.5:1. `ServiceDetail` reuses the same bleed and glow (`photo-glow`) without the switching stage. The `bleed` utility runs a band edge to edge; the homepage photos use it.

## Accessibility floor

- Targets at least 44px (`min-h-11`).
- Visible `focus-visible` outlines on every link and control.
- Body text on `--background` meets WCAG AA in both themes.
- Layouts are checked at 390px and 1440px wide.
