import type { Metadata } from 'next'

export const DEFAULT_SITE_URL = 'https://plant-sanctuary.vercel.app'

export function getSiteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
  return raw.replace(/\/$/, '')
}

export const SITE_SEO = {
  title: 'Plant Sanctuary | Indoor Plants, Succulents & Cacti Delivered in South Africa',
  description:
    'Shop indoor plants, succulents, cacti and plant & pot combos, including Spekboom, Golden Barrel and Bishop\'s Cap. Courier delivery nationwide, delivery included in the price. Secure Yoco checkout.',
  openGraph: {
    title: 'Plant Sanctuary | Plants & Pots Delivered Across South Africa',
    description:
      'Easy-care indoor plants, succulents, cacti and gift-ready plant & pot combos. Courier delivery nationwide with delivery included in the price, or collect in Broederstroom, Brits.',
    type: 'website' as const,
    locale: 'en_ZA',
  },
}

export function buildRootMetadata(ogImagePath = '/logo.webp'): Metadata {
  const metadataBase = new URL(`${getSiteOrigin()}/`)
  const ogImage = ogImagePath.startsWith('http')
    ? new URL(ogImagePath)
    : new URL(ogImagePath, metadataBase)

  return {
    metadataBase,
    title: SITE_SEO.title,
    description: SITE_SEO.description,
    alternates: { canonical: '/' },
    icons: { icon: '/favicon.avif' },
    openGraph: {
      title: SITE_SEO.openGraph.title,
      description: SITE_SEO.openGraph.description,
      type: SITE_SEO.openGraph.type,
      locale: SITE_SEO.openGraph.locale,
      url: metadataBase,
      images: [{ url: ogImage }],
    },
  }
}