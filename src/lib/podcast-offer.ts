import {
  formatUsd,
  headlineStartingPrice,
  type ServiceOffer,
} from './service-offer'

export const podcastPath = '/services/podcast-production/'

export const podcastTitle =
  'Mobile podcast production in Tampa | Ayoub Abedrabbo'

export type PodcastPackage = {
  id: 'record' | 'growth' | 'full'
  name: string
  startingPrice: number
  tagline: string
  delivery: string
  featured?: boolean
  features: string[]
}

export const podcastPackages: PodcastPackage[] = [
  {
    id: 'record',
    name: 'Record & Polish',
    startingPrice: 450,
    tagline: 'Full episode with color grading and mastered audio.',
    delivery: '3 days',
    features: [
      'On-location recording, up to 2 hours',
      'All gear brought, set up, and packed down',
      'Full episode, start to finish, no cuts',
      'Professional color grade',
      'Full audio mastering',
      'YouTube description, chapters and timestamps',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    startingPrice: 750,
    tagline: 'Add 3 animated shorts, social publishing and monthly reporting.',
    delivery: '3 days',
    featured: true,
    features: [
      'Everything in Record & Polish',
      '3 titles and 3 thumbnails for YouTube testing',
      '3 custom animated shorts with related YouTube links',
      'On-screen graphics using existing templates',
      'Publishing to YouTube, Instagram and Facebook',
      'Monthly performance summary',
    ],
  },
  {
    id: 'full',
    name: 'Full Service',
    startingPrice: 1000,
    tagline: 'Get 6 shorts, 10 highlights, distribution and episode reports.',
    delivery: '72 hours',
    features: [
      'Everything in Growth, with 6 custom shorts total',
      '10 more AI-assisted highlights with related links',
      'Spotify video and audio distribution to connected podcast apps',
      'Analytics report after every episode',
      'Dedicated analytics dashboard and monthly strategy call',
      'Recommended next steps in every report',
    ],
  },
]

export type PodcastComparisonRow = {
  name: string
  values: Record<PodcastPackage['id'], boolean | string>
}

export const podcastBundles = [
  'Two Record & Polish episodes for $800 in one visit. Up to one hour each, with the same location and setup.',
  'Two Growth episodes for $1,400 per month, including six shorts total. Available after a paid pilot.',
]

export const podcastComparison: PodcastComparisonRow[] = [
  {
    name: 'On-location recording',
    values: {
      record: 'Up to 2 hours',
      growth: 'Up to 2 hours',
      full: 'Up to 2 hours',
    },
  },
  {
    name: '4K video, 32-bit float audio',
    values: { record: true, growth: true, full: true },
  },
  {
    name: 'Color grade and audio mastering',
    values: { record: true, growth: true, full: true },
  },
  {
    name: 'YouTube description, chapters and timestamps',
    values: { record: true, growth: true, full: true },
  },
  {
    name: '3 titles + 3 thumbnails',
    values: { record: false, growth: true, full: true },
  },
  {
    name: 'Custom animated shorts',
    values: { record: false, growth: '3', full: '6' },
  },
  {
    name: 'Template graphics and social publishing',
    values: { record: false, growth: true, full: true },
  },
  {
    name: 'AI-assisted highlights',
    values: { record: false, growth: false, full: '10' },
  },
  {
    name: 'Podcast distribution',
    values: { record: '+$100', growth: '+$100', full: true },
  },
  {
    name: 'Reporting',
    values: { record: false, growth: 'Monthly', full: 'Each episode' },
  },
  {
    name: 'Dashboard and monthly strategy call',
    values: { record: false, growth: false, full: true },
  },
  {
    name: 'Delivery',
    values: { record: '3 days', growth: '3 days', full: '72 hours' },
  },
]

export type PodcastAddOn = {
  id: string
  label: string
  price: number
  billing?: 'once' | 'monthly'
  unit?: string
  description: string
  onlyFor?: PodcastPackage['id'][]
}

export const podcastAddOns: PodcastAddOn[] = [
  {
    id: 'distribution',
    label: 'Podcast distribution',
    price: 100,
    onlyFor: ['record', 'growth'],
    description:
      'Spotify video, audio via RSS to connected apps including Apple Podcasts, scheduling and release checks.',
  },
  {
    id: 'highlights',
    label: '10 social highlights',
    price: 150,
    onlyFor: ['record', 'growth'],
    description:
      'AI-assisted clips with branded captions. OpusClip picks the moments.',
  },
  {
    id: 'links',
    label: 'Related video links',
    price: 25,
    onlyFor: ['record', 'growth'],
    description:
      'Link up to 10 extra Shorts to an eligible video on your channel. Up to 25 for $50 by request.',
  },
  {
    id: 'recap',
    label: 'Written recap',
    price: 75,
    description: 'An episode summary ready for your blog or newsletter.',
  },
  {
    id: 'launch',
    label: 'Podcast launch',
    price: 500,
    billing: 'once',
    description:
      'Cover art, show description, Spotify hosting, RSS setup and directory submissions. You own the accounts.',
  },
  {
    id: 'landing',
    label: 'Podcast landing page',
    price: 500,
    billing: 'once',
    description:
      'One page with your trailer, latest episodes and listening links.',
  },
  {
    id: 'site',
    label: 'Custom website',
    price: 1500,
    billing: 'once',
    description:
      'A Cloudflare-hosted home for episodes, guests, sponsors and inquiries. Includes a landing page.',
  },
  {
    id: 'maintenance',
    label: 'Website care',
    price: 75,
    billing: 'monthly',
    description:
      'Routine website maintenance. We agree on the scope before booking.',
  },
  {
    id: 'dashboard',
    label: 'Analytics dashboard',
    price: 500,
    billing: 'once',
    onlyFor: ['record', 'growth'],
    description:
      'A dedicated website to follow audience growth across your connected accounts.',
  },
  {
    id: 'sponsor',
    label: 'Sponsor graphics',
    price: 250,
    billing: 'once',
    description: 'A reusable sponsor feature with logo placements.',
  },
  {
    id: 'intro',
    label: 'Animated intro and outro',
    price: 350,
    billing: 'once',
    description: 'A matching opening and closing sequence for your show.',
  },
  {
    id: 'trailer',
    label: 'Podcast trailer',
    price: 250,
    billing: 'once',
    description: 'A short introduction cut from your recorded material.',
  },
  {
    id: 'shorts',
    label: 'One additional animated short',
    price: 125,
    description:
      'One custom vertical clip beyond your package. Ask for a quote for more.',
  },
  {
    id: 'livestream',
    label: 'Livestream',
    price: 350,
    description:
      'Stream to YouTube and Facebook while I record in 4K. Your finished episode is included. Live camera switching is quoted separately.',
  },
  {
    id: 'platform',
    label: 'Extra livestream platform',
    price: 50,
    unit: 'each',
    description: 'Add Instagram, TikTok, or another destination.',
  },
  {
    id: 'graphics',
    label: 'Custom show graphics',
    price: 300,
    billing: 'once',
    description:
      'Reusable name titles, caption styles and show graphics. Typically $300–500.',
  },
  {
    id: 'rush',
    label: 'Under-24-hour delivery',
    price: 150,
    description: 'Your finished episode the next day.',
  },
  {
    id: 'raw',
    label: 'Raw files',
    price: 150,
    description: 'Original camera and isolated microphone files.',
  },
]

export const podcastExtraHour = 100
export const podcastMistakeCutsPerHour = 100
export const podcastTravelNote =
  'Travel within 30 miles of Tampa included. 30–60 miles: $75 flat. Farther: custom quote.'

export const podcastFaqs = [
  {
    question: 'Can you record or livestream with multiple cameras?',
    answer:
      'Yes. Tell me how many people will be on camera, where you’ll record and whether you want live switching or an edited episode. I’ll quote the camera angles, lighting, crew and editing for your show separately from the package estimate.',
  },
  {
    question: 'What do I get with a livestream?',
    answer:
      'I check the venue connection and channel access with you, stream to YouTube and Facebook, and record locally in 4K. You still receive the finished episode. The livestream fee covers each broadcast. Additional destinations and live camera switching cost extra.',
  },
  {
    question: 'Do I need a launch package?',
    answer:
      'Only if you need help setting up your show. Full Service includes ongoing distribution. New directory listings require approval, so I confirm launch timing separately from video delivery.',
  },
  {
    question: 'Can Alpha Bravo Media collaborate on YouTube?',
    answer:
      'With your approval, I can invite Alpha Bravo Media to collaborate on selected videos. Your channel keeps the upload. Reach depends on the audience and is never guaranteed.',
  },
  {
    question: 'What do I need to prepare?',
    answer:
      'Bring your topic and your guests. I handle the video, sound, lighting, setup and teardown. You plan the conversation.',
  },
  {
    question: 'Do you edit out mistakes?',
    answer: `Packages deliver the full episode, start to finish, with only the start and end trimmed. If you want mistakes, retakes, or dead air cut out, add mistake cuts for $${podcastMistakeCutsPerHour} per recorded hour.`,
  },
  {
    question: 'How are the shorts made?',
    answer:
      'I use HyperFrames for custom animated shorts and OpusClip to find additional highlights. OpusClip posts those clips automatically, so I don’t review each one first. We agree on a visual style first. New graphics are quoted separately. Publishing requires channel access and related links require YouTube advanced features.',
  },
  {
    question: 'What about corrections and storage?',
    answer:
      'One round of title or thumbnail corrections is included where applicable. Long-term storage and backups are excluded. Request raw files before recording if you want your own archive.',
  },
  {
    question: 'What is in the analytics report?',
    answer:
      'Views, follows, watch time, and click-through across YouTube, Facebook, and Instagram, compared with the previous period, plus what to try next. Figures from platform summaries or screenshots are labeled unverified.',
  },
  {
    question: 'What equipment do you use?',
    answer:
      'I tailor the camera and lighting setup to the room. I record in 4K, capture voices on separate microphone tracks with a 32-bit float recorder and grade the footage in DaVinci Resolve.',
  },
  {
    question: 'Where can we record?',
    answer: `At your location, or I can suggest free spaces. If you want a rented venue, I can help find one and the venue fee is billed at cost. ${podcastTravelNote}`,
  },
  {
    question: 'How do booking and payment work?',
    answer:
      'Half up front reserves your date and the rest is due at delivery. Recordings longer than 2 hours are $100 per extra hour.',
  },
]

export const podcastGuarantee =
  'Your episode on time, or the rush fee is waived and your next episode’s shorts are free.'

const platformAddOn = podcastAddOns.find((a) => a.id === 'platform')
if (!platformAddOn) throw new Error('Missing livestream platform add-on')
export const podcastExtraPlatformPrice = platformAddOn.price

export const podcastOffer: ServiceOffer = {
  name: 'Mobile podcast production',
  path: podcastPath,
  serviceType: 'On-location video podcast recording and post-production',
  unit: 'per episode',
  startingPrices: podcastPackages.map((p) => ({
    name: p.name,
    price: p.startingPrice,
  })),
  extraPrices: [
    {
      name: 'Extra recording hour',
      price: podcastExtraHour,
      note: 'for each recorded hour over 2',
    },
  ],
  facts: [
    'Who: Ayoub Abedrabbo, mobile podcast producer in Tampa, Florida',
    'Multi-camera recording and live switching are available by custom quote.',
    'Mobile 4K video podcast production: gear brought to your location, color-graded video, mastered audio, and optional custom shorts.',
    `Add-ons: ${podcastAddOns.map((a) => `${a.label} ${formatUsd(a.price)}`).join(', ')}`,
    ...podcastBundles,
    `Area: ${podcastTravelNote}`,
  ],
  inquiry: {
    subject: 'Podcast inquiry',
    sends:
      'show name, recording city, episodes per month, preferred first recording date, and the package and add-ons you want',
    note: 'The price estimator on the page opens an email draft with these fields. Ayoub replies to confirm availability.',
  },
  proof: [
    {
      label: 'Chop Shop Show case study',
      href: '/portfolio/chop-shop-show-podcast/',
    },
  ],
}

export const podcastDescription = `Mobile 4K video podcast production in Tampa. I bring the gear, record on location, and deliver a color-graded, audio-mastered episode with optional custom shorts. From ${formatUsd(headlineStartingPrice(podcastOffer))} per episode.`

export type PodcastEstimateInput = {
  packageId: PodcastPackage['id']
  addOns: string[]
  extraHours: number
  extraPlatforms: number
  mistakeCuts: boolean
}

// Production and per-episode services only.
export function estimatePodcastPrice(input: PodcastEstimateInput): number {
  const pkg = podcastPackages.find((p) => p.id === input.packageId)
  if (!pkg) throw new Error(`Unknown package: ${input.packageId}`)
  const addOns = podcastAddOns
    .filter(
      (a) => !a.billing && input.addOns.includes(a.id) && a.id !== 'platform',
    )
    .filter((a) => !a.onlyFor || a.onlyFor.includes(pkg.id))
    .reduce((sum, a) => sum + a.price, 0)
  const livestream = input.addOns.includes('livestream')
  const platforms = livestream
    ? input.extraPlatforms * podcastExtraPlatformPrice
    : 0
  const hours = 2 + input.extraHours
  return (
    pkg.startingPrice +
    addOns +
    platforms +
    input.extraHours * podcastExtraHour +
    (input.mistakeCuts ? hours * podcastMistakeCutsPerHour : 0)
  )
}

export function podcastPlan(
  input: PodcastEstimateInput,
  episodes: number,
  paired: boolean,
) {
  const bundled =
    paired &&
    episodes % 2 === 0 &&
    !input.extraHours &&
    input.packageId !== 'full'
  const base = podcastPackages.find((p) => p.id === input.packageId)!
  const discount = bundled
    ? base.startingPrice - (input.packageId === 'record' ? 400 : 700)
    : 0
  const perEpisode =
    estimatePodcastPrice(input) -
    discount -
    (bundled && input.packageId === 'record' && input.mistakeCuts
      ? podcastMistakeCutsPerHour
      : 0)
  const selected = podcastAddOns.filter(
    (a) =>
      input.addOns.includes(a.id) &&
      (!a.onlyFor || a.onlyFor.includes(input.packageId)),
  )
  const fees = (billing: PodcastAddOn['billing']) =>
    selected
      .filter((a) => a.billing === billing)
      .reduce((sum, a) => sum + a.price, 0)
  const setup = fees('once')
  const monthly = perEpisode * episodes + fees('monthly')
  return { setup, monthly, perEpisode, bundled }
}
