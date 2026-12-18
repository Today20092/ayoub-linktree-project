import { eventPortraitOffer } from './event-portrait-offer'
import { podcastOffer } from './podcast-offer'

// Display order for the homepage links and services page.
export const serviceDirectory = {
  podcast: {
    path: podcastOffer.path,
    title: 'Podcast production',
    shortTitle: 'Podcasts',
    line: 'Compare packages and plan a recording month.',
  },
  event: {
    path: eventPortraitOffer.path,
    title: eventPortraitOffer.name,
    line: 'See coverage options and starting prices.',
  },
  video: {
    path: '/services/video-production/',
    title: 'Video production',
    line: 'Plan an interview or a location shoot.',
  },
  web: {
    path: '/services/web-development/',
    title: 'Websites & apps',
    line: 'Explore my software and discuss a project.',
  },
} as const

export type ServiceKey = keyof typeof serviceDirectory
