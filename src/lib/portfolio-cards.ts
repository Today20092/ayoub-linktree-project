import type { ImageMetadata } from 'astro'
import { getCollection } from 'astro:content'

import { sortPortfolioProjects } from './portfolio-order'

export type PortfolioCard = Awaited<
  ReturnType<typeof getPortfolioCards>
>[number]

/** Filter tags for the portfolio grid, derived from the project category. */
function portfolioFilters(category: string, heroVideo?: string) {
  return [
    /photograph|portrait/i.test(category) && 'photography',
    (Boolean(heroVideo) ||
      /video|documentary storytelling|field production/i.test(category)) &&
      'video',
    /podcast/i.test(category) && 'podcasts',
    /web|software|analytics|automation/i.test(category) && 'software',
  ]
    .filter(Boolean)
    .join(' ')
}

export async function getPortfolioCards() {
  return (await getCollection('portfolio'))
    .sort(sortPortfolioProjects)
    .map((entry) => {
      const asset = entry.data.thumbnail ?? entry.data.featuredImage
      const meta =
        typeof asset === 'object' && asset !== null ? asset : undefined

      return {
        slug: entry.id,
        title: entry.data.title,
        category: entry.data.category,
        filters: portfolioFilters(entry.data.category, entry.data.heroVideo),
        thumbnail:
          meta && 'filename' in meta
            ? meta.src
            : (asset as ImageMetadata | string),
        imageAlt:
          meta && 'alt' in meta
            ? meta.alt
            : ((entry.data.thumbnail && entry.data.thumbnailAlt) ??
              entry.data.imageAlt),
        imageWidth:
          meta && 'width' in meta ? meta.width : entry.data.imageWidth,
        imageHeight:
          meta && 'height' in meta ? meta.height : entry.data.imageHeight,
      }
    })
}
