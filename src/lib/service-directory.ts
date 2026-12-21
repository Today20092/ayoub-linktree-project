import { eventPortraitOffer } from './event-portrait-offer'
import { podcastOffer } from './podcast-offer'

// Display order for the homepage links and services page.
export const serviceDirectory = {
  podcast: {
    path: podcastOffer.path,
    title: 'Podcast production',
    shortTitle: 'Podcasts',
  },
  event: {
    path: eventPortraitOffer.path,
    title: eventPortraitOffer.name,
  },
  video: {
    path: '/services/video-production/',
    title: 'Video production',
  },
  web: {
    path: '/services/web-development/',
    title: 'Websites & apps',
  },
} as const

export type ServiceKey = keyof typeof serviceDirectory
