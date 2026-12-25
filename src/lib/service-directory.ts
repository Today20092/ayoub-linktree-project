import { consultingOffer } from './consulting-offer'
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
  calls: {
    path: consultingOffer.path,
    title: consultingOffer.name,
    shortTitle: 'Calls',
  },
} as const

export type ServiceKey = keyof typeof serviceDirectory
