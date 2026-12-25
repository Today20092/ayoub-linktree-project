import { defineConfig, fontProviders } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'

import cloudflare from '@astrojs/cloudflare'

// https://astro.build/config
export default defineConfig({
  site: process.env.ASTRO_SITE_URL ?? 'https://ayoubabed.xyz',
  trailingSlash: 'always',
  session: false,
  fonts: [
    {
      provider: fontProviders.fontshare(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-jakarta',
      weights: ['200 800'],
      styles: ['normal', 'italic'],
      display: 'swap',
    },
    {
      provider: fontProviders.fontshare(),
      name: 'Zodiak',
      cssVariable: '--font-zodiak',
      weights: ['100 900'],
      styles: ['normal', 'italic'],
      display: 'swap',
    },
  ],
  server: {
    allowedHosts: [
      'desktop-ayoub.cuttlefish-coho.ts.net',
      'payments.ayoubabed.xyz',
    ],
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "object-src 'none'",
        "img-src 'self' data: blob: https://i.ytimg.com https://i1.ytimg.com https://photos.ayoubabed.xyz https://favicons.page",
        "font-src 'self' https://cdn.fontshare.com data:",
        // challenges.cloudflare.com: the Turnstile spam check on the inquiry form.
        'frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com',
        "connect-src 'self' https://photos.ayoubabed.xyz https://cloudflareinsights.com https://tiles.openfreemap.org",
        'upgrade-insecure-requests',
      ],
      scriptDirective: {
        resources: [
          "'self'",
          "'wasm-unsafe-eval'",
          'https://static.cloudflareinsights.com',
          'https://challenges.cloudflare.com',
        ],
      },
      styleDirective: {
        resources: ["'self'", 'https://api.fontshare.com', "'unsafe-inline'"],
      },
    },
  },

  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, '')
        return (
          !pathname.startsWith('/admin/') &&
          pathname !== '/payments' &&
          pathname !== '/portfolio/alphabravomedia' &&
          !pathname.includes('/photo/')
        )
      },
    }),
  ],

  image: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'i1.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'photos.ayoubabed.xyz',
        pathname: '/events/**',
      },
      {
        protocol: 'https',
        hostname: 'keet.io',
        pathname: '/assets/favicons/**',
      },
    ],
  },

  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare({
    // GitHub CI has no Cloudflare token, so it builds against local binding simulators.
    remoteBindings: process.env.ASTRO_LOCAL_BINDINGS !== '1',
    imageService: {
      build: 'cloudflare-binding',
      runtime: 'cloudflare-binding',
    },
  }),
})
