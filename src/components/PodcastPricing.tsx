import { useEffect, useId, useState } from 'react'
import {
  CheckIcon,
  Copy,
  MailIcon,
  MinusIcon,
  Radio,
  Clapperboard,
  Link2,
  FileText,
  Rocket,
  PanelsTopLeft,
  Globe,
  Wrench,
  ChartColumn,
  BadgeDollarSign,
  Film,
  Play,
  Smartphone,
  Video,
  Palette,
  Timer,
  HardDrive,
  Scissors,
  Info,
  MapPin,
  CalendarCheck,
  Plus,
  ChevronDown,
  type LucideIcon,
} from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { inputClassName } from '@/components/ui/input'
import { buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import {
  podcastPlan,
  podcastAddOns,
  podcastBundles,
  podcastComparison,
  podcastExtraHour,
  podcastExtraPlatformPrice,
  podcastFaqs,
  podcastMistakeCutsPerHour,
  podcastOffer,
  podcastPackages,
  podcastTravelNote,
  type PodcastPackage,
} from '@/lib/podcast-offer'
import { formatUsd as usd, offerMailto } from '@/lib/service-offer'

const extraIcons: Record<string, LucideIcon> = {
  distribution: Radio,
  highlights: Clapperboard,
  links: Link2,
  recap: FileText,
  launch: Rocket,
  landing: PanelsTopLeft,
  site: Globe,
  maintenance: Wrench,
  dashboard: ChartColumn,
  sponsor: BadgeDollarSign,
  intro: Film,
  trailer: Play,
  shorts: Smartphone,
  livestream: Video,
  graphics: Palette,
  rush: Timer,
  raw: HardDrive,
  cuts: Scissors,
}

function Extra({
  item,
  selected,
  onToggle,
}: {
  item: {
    id: string
    label: string
    description: string
    price: number
    unit?: string
  }
  selected: boolean
  onToggle: () => void
}) {
  const Icon = extraIcons[item.id] ?? Plus
  return (
    <li
      className={cn(
        'relative self-start rounded-xl border',
        selected && 'border-primary bg-primary/10',
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={onToggle}
        className="hover:bg-muted/50 focus-visible:ring-ring flex w-[calc(100%-2.75rem)] cursor-pointer items-center gap-2 rounded-xl py-4 pl-3 text-left text-sm font-medium focus-visible:ring-2"
      >
        <Icon aria-hidden className="text-primary size-5 shrink-0" />
        <span className="flex-1">{item.label}</span>
        <span className="shrink-0 tabular-nums">
          +{usd(item.price)}
          {item.unit && (
            <span className="text-muted-foreground block text-right text-xs">
              {item.unit}
            </span>
          )}
        </span>
        {selected ? (
          <CheckIcon aria-hidden className="text-primary size-4 shrink-0" />
        ) : (
          <Plus aria-hidden className="text-muted-foreground size-4 shrink-0" />
        )}
      </button>
      <details className="group">
        <summary className="text-muted-foreground hover:text-foreground group-open:text-primary focus-visible:ring-ring absolute top-1 right-0 grid size-11 cursor-pointer list-none place-items-center rounded-lg focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
          <Info aria-hidden className="size-4" />
          <span className="sr-only">Details for {item.label}</span>
        </summary>
        <p className="text-muted-foreground px-3 pb-4 text-sm leading-5">
          {item.description}
        </p>
      </details>
    </li>
  )
}

function FeatureCell({ value }: { value: boolean | string }) {
  if (typeof value === 'string')
    return <span className="text-muted-foreground text-sm">{value}</span>
  return value ? (
    <CheckIcon aria-label="Included" className="text-primary mx-auto size-4" />
  ) : (
    <MinusIcon
      aria-label="Not included"
      className="text-muted-foreground/40 mx-auto size-4"
    />
  )
}

export default function PodcastPricing() {
  const id = useId()
  const [packageId, setPackageId] = useState<PodcastPackage['id']>('growth')
  const [addOns, setAddOns] = useState<string[]>([])
  const [extraHours, setExtraHours] = useState(0)
  const [extraPlatforms, setExtraPlatforms] = useState(0)
  const [mistakeCuts, setMistakeCuts] = useState(false)

  const pkg = podcastPackages.find((p) => p.id === packageId)!
  const visibleAddOns = podcastAddOns.filter(
    (a) => a.id !== 'platform' && (!a.onlyFor || a.onlyFor.includes(packageId)),
  )
  const livestream = addOns.includes('livestream')
  const [episodes, setEpisodes] = useState(1)
  const [paired, setPaired] = useState(false)
  const [ready, setReady] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const selected = podcastPackages.find((p) => p.id === query.get('package'))
    if (selected) {
      setPackageId(selected.id)
      const count = Number(query.get('episodes'))
      if ([1, 2, 3, 4].includes(count)) setEpisodes(count)
      const hours = Number(query.get('hours'))
      const platforms = Number(query.get('platforms'))
      if ([0, 1, 2].includes(hours)) setExtraHours(hours)
      if ([0, 1, 2].includes(platforms)) setExtraPlatforms(platforms)
      setPaired(query.get('paired') === '1')
      setMistakeCuts(query.get('cuts') === '1')
      const extras = query.getAll('extra')
      setAddOns(
        podcastAddOns
          .filter(
            (a) =>
              extras.includes(a.id) &&
              a.id !== 'platform' &&
              !(a.id === 'site' && extras.includes('landing')),
          )
          .map((a) => a.id),
      )
    }
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    const url = new URL(window.location.href)
    const q = url.searchParams
    if (
      !q.has('package') &&
      packageId === 'growth' &&
      episodes === 1 &&
      !paired &&
      !mistakeCuts &&
      !extraHours &&
      !extraPlatforms &&
      !addOns.length
    )
      return
    q.set('package', packageId)
    q.set('episodes', String(episodes))
    q.set('hours', String(extraHours))
    q.set('platforms', String(extraPlatforms))
    q.set('paired', paired ? '1' : '0')
    q.set('cuts', mistakeCuts ? '1' : '0')
    q.delete('extra')
    addOns.forEach((id) => q.append('extra', id))
    window.history.replaceState(window.history.state, '', url)
    setCopyStatus('')
  }, [
    ready,
    packageId,
    episodes,
    paired,
    mistakeCuts,
    extraHours,
    extraPlatforms,
    addOns,
  ])
  async function copyPlan() {
    const url = new URL(location.href)
    url.hash = 'estimate'
    try {
      await navigator.clipboard.writeText(url.href)
      setCopyStatus('Plan link copied.')
    } catch {
      setCopyStatus(url.href)
    }
  }
  const { setup, monthly, perEpisode, bundled } = podcastPlan(
    {
      packageId,
      addOns,
      extraHours,
      extraPlatforms,
      mistakeCuts,
    },
    episodes,
    paired,
  )

  const toggle = (addOnId: string) =>
    setAddOns((prev) =>
      prev.includes(addOnId)
        ? prev.filter((x) => x !== addOnId)
        : [
            ...prev.filter(
              (id) =>
                !(
                  (id === 'site' && addOnId === 'landing') ||
                  (id === 'landing' && addOnId === 'site')
                ),
            ),
            addOnId,
          ],
    )

  const chosen = [
    ...visibleAddOns.filter((a) => addOns.includes(a.id)).map((a) => a.label),
    ...(livestream && extraPlatforms
      ? [`${extraPlatforms} extra livestream platform(s)`]
      : []),
    ...(extraHours ? [`${extraHours} extra recording hour(s)`] : []),
    ...(mistakeCuts ? ['Mistake cuts'] : []),
  ]
  function openDraft(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const field = (name: string) => String(fields.get(name) ?? '').trim()
    window.location.href = offerMailto(
      podcastOffer,
      pkg.name,
      [
        `Package: ${pkg.name} (from ${usd(pkg.startingPrice)})`,
        `Add-ons: ${chosen.length ? chosen.join(', ') : 'None'}`,
        `Estimated ${usd(perEpisode)} per episode, ${usd(monthly)} monthly, ${usd(setup)} one-time. ${bundled ? 'Two-episode offer requested.' : ''}`,
        '',
        'Show name: ' + field('show'),
        'Recording location (city): ' + field('city'),
        `Episodes per month: ${episodes}`,
        'Preferred first recording date: ' + field('date'),
      ].join('\n'),
    )
  }

  return (
    <div>
      <section
        id="estimate"
        aria-label="Podcast estimate"
        className="grid scroll-mt-24 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16"
      >
        <div className="min-w-0">
          <fieldset className="min-w-0">
            <legend className="mb-4 text-xl font-semibold">
              Choose a package{' '}
              <span className="text-muted-foreground text-sm font-normal">
                · per episode
              </span>
            </legend>
            <div className="space-y-3">
              {podcastPackages.map((p) => (
                <label
                  key={p.id}
                  className="hover:bg-muted has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-ring grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 rounded-xl border p-4 transition-colors has-focus-visible:ring-2 sm:gap-x-5 sm:p-5"
                >
                  <input
                    type="radio"
                    name={id + '-package'}
                    value={p.id}
                    checked={packageId === p.id}
                    onChange={() => setPackageId(p.id)}
                    className="accent-primary size-4 sm:row-span-2"
                  />
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-lg font-semibold tabular-nums sm:row-span-2">
                    <span className="text-muted-foreground text-xs font-normal">
                      from{' '}
                    </span>
                    {usd(p.startingPrice)}
                  </span>
                  <span className="text-muted-foreground col-span-2 col-start-2 text-sm leading-6 sm:col-span-1 sm:col-start-2">
                    {p.tagline}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <details className="group mt-2 mb-7">
            <summary className="text-link flex min-h-12 cursor-pointer list-none items-center gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
              Compare packages
              <ChevronDown
                aria-hidden
                className="size-4 group-open:rotate-180"
              />
            </summary>
            <div className="hidden sm:block">
              <Table scrollLabel="Package comparison">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-2/5">What you get</TableHead>
                    {podcastPackages.map((p) => (
                      <TableHead key={p.id} className="text-center">
                        {p.name}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {podcastComparison.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell className="font-medium whitespace-normal">
                        {row.name}
                      </TableCell>
                      {podcastPackages.map((p) => (
                        <TableCell key={p.id} className="text-center">
                          <FeatureCell value={row.values[p.id]} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="space-y-6 sm:hidden">
              {podcastPackages.map((p) => (
                <div key={p.id}>
                  <h4 className="font-semibold">{p.name}</h4>
                  <ul className="text-muted-foreground mt-2 list-disc space-y-2 pl-5 text-sm">
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                    <li>Delivered in {p.delivery}</li>
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 text-sm leading-6">
              <h4 className="font-semibold">Recording two episodes?</h4>
              {podcastBundles.map((offer) => (
                <p key={offer}>{offer}</p>
              ))}
            </div>
          </details>
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span id={id + '-count'}>Episodes per month</span>
              <ToggleGroup
                aria-labelledby={id + '-count'}
                variant="outline"
                value={[String(episodes)]}
                onValueChange={(v) => v[0] && setEpisodes(Number(v[0]))}
              >
                {[1, 2, 3, 4].map((n) => (
                  <ToggleGroupItem
                    className="min-h-11 min-w-11"
                    key={n}
                    value={String(n)}
                  >
                    {n}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            {episodes % 2 === 0 && !extraHours && packageId !== 'full' && (
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={paired}
                  onChange={(e) => setPaired(e.target.checked)}
                />
                {packageId === 'record'
                  ? 'Record in pairs at one location, up to 1 hour each ($800 per pair)'
                  : 'Use the two-episode Growth rate after a paid pilot ($1,400 per pair)'}
              </label>
            )}
            <details className="group/extras border-t pt-4">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
                Optional extras
                <ChevronDown
                  aria-hidden
                  className="size-5 group-open/extras:rotate-180"
                />
              </summary>
              <div className="mt-3 space-y-5">
                {' '}
                {(['episode', 'once', 'monthly'] as const).map((group) => (
                  <details key={group} className="border-t pt-4">
                    <summary className="cursor-pointer font-semibold">
                      {group === 'episode'
                        ? 'Per episode'
                        : group === 'once'
                          ? 'Launch, branding and websites · one time'
                          : 'Website care · monthly'}
                    </summary>
                    <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-2">
                      {visibleAddOns
                        .filter((a) => (a.billing ?? 'episode') === group)
                        .map((a) => (
                          <Extra
                            key={a.id}
                            item={a}
                            selected={addOns.includes(a.id)}
                            onToggle={() => toggle(a.id)}
                          />
                        ))}
                      {group === 'episode' && (
                        <Extra
                          item={{
                            id: 'cuts',
                            label: 'Mistake cuts',
                            price: podcastMistakeCutsPerHour,
                            unit: '/ hour',
                            description:
                              'Remove mistakes, retakes, and dead air. Packages keep the full episode uncut.',
                          }}
                          selected={mistakeCuts}
                          onToggle={() => setMistakeCuts(!mistakeCuts)}
                        />
                      )}
                    </ul>
                  </details>
                ))}
                <div className="flex flex-wrap gap-6">
                  <div className="flex flex-col gap-2">
                    <span id={`${id}-hours`} className="text-sm font-medium">
                      Extra recording hours{' '}
                      <span className="text-muted-foreground font-normal">
                        (+{usd(podcastExtraHour)} each)
                      </span>
                    </span>
                    <ToggleGroup
                      aria-labelledby={`${id}-hours`}
                      variant="outline"
                      value={[String(extraHours)]}
                      onValueChange={(v) => v[0] && setExtraHours(Number(v[0]))}
                    >
                      {[0, 1, 2].map((n) => (
                        <ToggleGroupItem
                          className="min-h-11 min-w-11"
                          key={n}
                          value={String(n)}
                        >
                          {n === 0 ? 'None' : `+${n}`}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </div>
                  {livestream && (
                    <div className="flex flex-col gap-2">
                      <span
                        id={`${id}-platforms`}
                        className="text-sm font-medium"
                      >
                        Extra livestream platforms{' '}
                        <span className="text-muted-foreground font-normal">
                          (+{usd(podcastExtraPlatformPrice)} each)
                        </span>
                      </span>
                      <ToggleGroup
                        aria-labelledby={`${id}-platforms`}
                        variant="outline"
                        size="sm"
                        value={[String(extraPlatforms)]}
                        onValueChange={(v) =>
                          v[0] && setExtraPlatforms(Number(v[0]))
                        }
                      >
                        {[0, 1, 2].map((n) => (
                          <ToggleGroupItem
                            className="min-h-11 min-w-11"
                            key={n}
                            value={String(n)}
                          >
                            {n === 0 ? 'None' : `+${n}`}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  )}
                </div>
              </div>
            </details>
          </div>
        </div>

        <Card className="lg:sticky lg:top-24 lg:has-[details[open]]:static">
          <CardHeader>
            <CardDescription>Monthly estimate</CardDescription>
            <CardTitle
              className="text-4xl font-bold tabular-nums"
              aria-live="polite"
            >
              {usd(monthly)}
              <span className="text-muted-foreground text-sm font-normal">
                {' '}
                / month
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span>
                {pkg.name} · {episodes}{' '}
                {episodes === 1 ? 'episode' : 'episodes'}
              </span>
              {(episodes > 1 || monthly !== perEpisode) && (
                <span className="tabular-nums">{usd(perEpisode)} each</span>
              )}
            </div>
            {setup > 0 && (
              <div className="space-y-2" aria-live="polite">
                <div className="flex justify-between gap-2">
                  <span>One-time setup</span>
                  <span>{usd(setup)}</span>
                </div>
                <div className="flex justify-between gap-2 font-semibold">
                  <span>First month total</span>
                  <span>{usd(monthly + setup)}</span>
                </div>
              </div>
            )}
            {bundled && <p>Two-episode pricing applied.</p>}
            {chosen.length > 0 && (
              <ul className="text-muted-foreground flex flex-col gap-1">
                {chosen.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
            <Separator />
            <div className="text-muted-foreground space-y-2 text-xs leading-5">
              <p className="flex gap-2">
                <MapPin
                  className="text-primary mt-0.5 size-4 shrink-0"
                  aria-hidden
                />
                {podcastTravelNote}
              </p>
              <p className="flex gap-2">
                <CalendarCheck
                  className="text-primary mt-0.5 size-4 shrink-0"
                  aria-hidden
                />
                50% to book, 50% on delivery.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <details className="group w-full">
              <summary
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  'h-12 w-full cursor-pointer list-none rounded-lg font-semibold [&::-webkit-details-marker]:hidden',
                )}
              >
                <MailIcon aria-hidden />
                Email this plan
                <ChevronDown
                  aria-hidden
                  className="size-4 group-open:rotate-180"
                />
              </summary>
              <form onSubmit={openDraft} className="mt-5 space-y-4">
                {(
                  [
                    ['show', 'Show name'],
                    ['city', 'Recording city'],
                    ['date', 'Preferred date'],
                  ] as const
                ).map(([name, label]) => (
                  <label className="grid gap-2" key={name}>
                    {label}
                    <input
                      name={name}
                      maxLength={80}
                      className={cn(inputClassName, 'min-h-11 rounded-lg')}
                    />
                  </label>
                ))}
                <p className="text-muted-foreground text-sm">
                  These details are optional. Your plan and estimate go into the
                  draft.
                </p>
                <button
                  type="submit"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'min-h-11 w-full rounded-lg',
                  )}
                >
                  Open email draft
                </button>
              </form>
            </details>
            <button
              type="button"
              className={buttonVariants({
                variant: 'ghost',
                size: 'icon',
                className: 'size-11 cursor-pointer rounded-lg',
              })}
              aria-label="Copy plan link"
              title="Copy plan link"
              onClick={copyPlan}
            >
              <Copy aria-hidden="true" />
            </button>
            <span
              className="w-full text-center text-sm break-all select-all empty:hidden"
              role="status"
            >
              {copyStatus}
            </span>
          </CardFooter>
        </Card>
      </section>
    </div>
  )
}

export function PodcastFaq() {
  return (
    <Accordion className="w-full">
      {podcastFaqs.map((item) => (
        <AccordionItem key={item.question} value={item.question}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
