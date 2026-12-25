import { serviceDirectory } from './service-directory'

// The one list of static public pages. Dynamic routes (portfolio entries,
// galleries) are generated where they are served; see docs/website-content.md.
export type NavKey =
  | 'work'
  | 'services'
  | 'connect'
  | 'home'
  | 'galleries'
  | 'event-photography'
  | 'podcasts'
  | 'about'
  | 'contact'

export type PublicRoute = {
  /** Public path, with leading and trailing slash. */
  path: string
  /** Link text in the header and footer. */
  label: string
  /** Shorter label for the header nav; defaults to `label`. */
  navLabel?: string
  /** Header link; the key is what pages pass as `activeNav`. */
  nav?: NavKey
  footer?: true
  /** Listed in /sitemap.xml. */
  sitemap: true
  /** Gets the public page Cache-Control (public-delivery.ts). */
  cache?: true
  /** Listed under "Key pages" in /llms.txt. */
  keyPage?: { label: string; description: string }
}

export const publicRoutes: readonly PublicRoute[] = [
  {
    path: '/',
    label: 'Home',

    sitemap: true,
    cache: true,
    keyPage: {
      label: 'Portfolio',
      description:
        'Selected photography, videography, podcast, and digital media projects.',
    },
  },
  {
    path: '/portfolio/',
    label: 'Portfolio',
    nav: 'work',
    navLabel: 'Work',
    footer: true,
    sitemap: true,
    cache: true,
    keyPage: {
      label: 'All projects',
      description:
        'Every photography, video, podcast, and software project, with filters.',
    },
  },
  {
    path: '/services/',
    label: 'Services',
    nav: 'services',
    footer: true,
    sitemap: true,
    cache: true,
  },
  {
    path: serviceDirectory.video.path,
    label: serviceDirectory.video.title,
    sitemap: true,
    cache: true,
  },
  {
    path: serviceDirectory.web.path,
    label: serviceDirectory.web.title,
    sitemap: true,
    cache: true,
  },
  {
    path: serviceDirectory.calls.path,
    label: serviceDirectory.calls.title,
    sitemap: true,
    cache: true,
  },
  {
    path: '/connect/',
    label: 'Connect',
    footer: true,
    sitemap: true,
    cache: true,
  },
  {
    path: '/galleries/',
    footer: true,
    label: 'Galleries',
    nav: 'galleries',
    sitemap: true,
    keyPage: {
      label: 'Event galleries',
      description: 'Public event and wedding photography galleries.',
    },
  },
  {
    path: serviceDirectory.event.path,
    label: serviceDirectory.event.title,
    navLabel: 'Events',
    sitemap: true,
    cache: true,
  },
  {
    path: serviceDirectory.podcast.path,
    label: serviceDirectory.podcast.shortTitle,
    sitemap: true,
    cache: true,
  },
  {
    path: '/about/',
    label: 'About',
    nav: 'about',
    footer: true,
    sitemap: true,
    cache: true,
    keyPage: { label: 'About', description: 'Background and areas of work.' },
  },
  {
    path: '/contact/',
    label: 'Contact',
    navLabel: 'Project inquiries',
    nav: 'contact',
    footer: true,
    sitemap: true,
    cache: true,
    keyPage: {
      label: 'Contact',
      description: 'Email and contact card options.',
    },
  },
  {
    path: '/privacy/',
    label: 'Privacy',
    footer: true,
    sitemap: true,
    cache: true,
    keyPage: {
      label: 'Privacy',
      description:
        'Current site, gallery, analytics, and third-party resource information.',
    },
  },
]
