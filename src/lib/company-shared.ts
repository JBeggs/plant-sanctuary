import { SITE_CONTACT, SITE_CONTACT_FOOTER_PHONE } from '@/lib/site-contact'
import { STOREFRONT } from '@/lib/storefront-copy'

export interface Company {
  name: string
  tagline: string
  description: string
  logoUrl: string | null
  heroImageUrl: string | null
  ogImageUrl: string | null
  contact: {
    email: string
    phone: string
    address: string
  }
  social: {
    facebook: string
    twitter: string
    instagram: string
  }
}

export const FALLBACK_COMPANY: Company = {
  name: 'Plant Sanctuary',
  tagline: STOREFRONT.tagline,
  description: STOREFRONT.footerDescription,
  logoUrl: null,
  heroImageUrl: null,
  ogImageUrl: null,
  contact: {
    email: SITE_CONTACT.email,
    phone: SITE_CONTACT_FOOTER_PHONE,
    address: SITE_CONTACT.address,
  },
  social: { facebook: '', twitter: '', instagram: '' },
}

export function companyMonogram(name: string): string {
  const trimmed = (name || '').trim()
  if (!trimmed) return 'PS'
  const parts = trimmed.split(/\s+/)
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
}
