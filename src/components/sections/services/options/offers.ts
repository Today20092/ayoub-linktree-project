import podcast from '@/assets/client-work/results-after-work-session.webp'
import event from '@/assets/portraits/angel-birthday-cover.jpg'
import video from '@/assets/client-work/ya-hala-the-joe-show/youssef-hussein-close-up.jpg'
import web from '@/assets/technical-work/yahala-site.png'
import {
  eventPortraitOffer,
  eventPortraitProofGalleryUrl,
} from '@/lib/event-portrait-offer'
import { podcastOffer } from '@/lib/podcast-offer'
import { serviceDirectory } from '@/lib/service-directory'
import { formatUsd, headlineStartingPrice } from '@/lib/service-offer'

const quote = { price: 'Custom quote', unit: 'Priced for your project' }

export const offers = {
  podcast: {
    ...serviceDirectory.podcast,
    need: 'A show to record',
    line: 'I bring the recording gear and lights to you, then deliver the finished episode in three days.',
    price: `From ${formatUsd(headlineStartingPrice(podcastOffer))}`,
    unit: 'per episode',
    action: 'See packages',
    href: serviceDirectory.podcast.path,
    image: podcast,
    focus: '50% 60%',
    alt: 'Two people talking on a podcast set with softboxes, microphones and cameras around them',
    proof: 'Results After Work with Tony Baker',
    proofHref: '/portfolio/results-after-work-podcast/',
  },
  event: {
    ...serviceDirectory.event,
    need: 'An event coming up',
    line: 'Portraits are included. Photos reach your gallery within minutes, and your guests get them free.',
    price: `From ${formatUsd(headlineStartingPrice(eventPortraitOffer))}`,
    unit: 'for one hour',
    action: 'See coverage',
    href: serviceDirectory.event.path,
    image: event,
    focus: '50% 40%',
    alt: 'Angel laughing with his family around a birthday cake',
    proof: 'Angel’s birthday party',
    proofHref: eventPortraitProofGalleryUrl,
  },
  video: {
    ...serviceDirectory.video,
    need: 'An interview or story to film',
    line: 'I handle lighting, sound and camera work for interviews, events and location shoots, and can edit the footage.',
    ...quote,
    action: 'Get a quote',
    href: serviceDirectory.video.path + '#inquiry',
    image: video,
    focus: '60% 50%',
    alt: 'Youssef Hussein speaking into a podcast microphone in a hotel atrium',
    proof: 'Ya Hala USA × Joe Show',
    proofHref: '/portfolio/ya-hala-the-joe-show/',
  },
  web: {
    ...serviceDirectory.web,
    need: 'A website or app to build',
    line: 'I build websites and custom software for businesses, schools and community groups.',
    ...quote,
    action: 'Get a quote',
    href: serviceDirectory.web.path + '#inquiry',
    image: web,
    focus: '50% 0%',
    alt: 'Ya Hala USA homepage with the Ya Hala with Haithum banner',
    proof: 'Ya Hala USA website',
    proofHref: '/portfolio/ya-hala/',
  },
}
