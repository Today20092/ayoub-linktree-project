import type { ServiceOffer } from './service-offer'

// Paid one-to-one video calls. The inquiry form is the booking: no calendar
// and no payment integration until calls come in often enough to need them.
export const consultingOffer: ServiceOffer = {
  name: 'Consulting calls',
  path: '/services/consulting-calls/',
  serviceType: 'Video, podcast and creator workflow consulting',
  unit: 'per video call',
  startingPrices: [
    { name: '30 minutes', price: 50 },
    { name: '60 minutes', price: 90 },
  ],
  facts: [
    'One-to-one video call, anywhere',
    'Video and podcast setup: cameras, audio and lighting',
    'Editing and archive workflow: DaVinci Resolve and storage',
    'Self-hosting and automation for creators: Syncthing, Obsidian and local AI transcription',
    'Paid before the call starts',
  ],
  inquiry: {
    subject: 'Consulting call',
    sends: 'your question, the call length and times that suit you',
    note: 'Ayoub confirms a time by email and sends a payment link.',
  },
  proof: [
    {
      label: 'Alpha Bravo Media on YouTube',
      href: 'https://www.youtube.com/@AlphaBravoMedia',
    },
  ],
}

export const consultingTopics: readonly [string, string][] = [
  [
    'Video & podcast setup',
    'Cameras, microphones and lighting for your room and budget.',
  ],
  [
    'Editing & archive',
    'A DaVinci Resolve workflow, and where finished projects are stored.',
  ],
  [
    'Self-hosting & automation',
    'Syncthing, Obsidian and local AI transcription, set up for your work.',
  ],
]
