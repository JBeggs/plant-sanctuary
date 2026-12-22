import { unstable_cache } from 'next/cache'
import { normaliseLogoUrl } from './image-utils'
import { SITE_CONTACT, SITE_CONTACT_FOOTER_PHONE } from './site-contact'
import { STOREFRONT } from './storefront-copy'
import { FALLBACK_COMPANY, companyMonogram, type Company } from './company-shared'
import { getSiteSettingsMap } from './site-settings'
import { resolvePublicContactEmail } from './platform-contact-email'
import {
  resolvePublicContactAddress,
  resolvePublicContactPhone,
} from './normalize-contact'

export { FALLBACK_COMPANY, companyMonogram }
export type { Company }

function coerceString(v: unknown): string {
  if (typeof v === 'string') return v
  if (v == null) return ''
  return String(v)
}

async function fetchCompanyUncached(): Promise<Company> {
  try {
    const map = await getSiteSettingsMap()
    return {
      name: coerceString(map.site_name) || FALLBACK_COMPANY.name,
      tagline: coerceString(map.site_tagline) || STOREFRONT.tagline,
      description: coerceString(map.site_description) || STOREFRONT.footerDescription,
      logoUrl: normaliseLogoUrl(map.site_logo),
      heroImageUrl: normaliseLogoUrl(map.hero_image ?? map.site_hero),
      ogImageUrl: normaliseLogoUrl(map.og_image ?? map.site_og_image),
      contact: {
        email:
          resolvePublicContactEmail(coerceString(map.contact_email), map) || SITE_CONTACT.email,
        phone: resolvePublicContactPhone(map.contact_phone),
        address: resolvePublicContactAddress(map.contact_address),
      },
      social: {
        facebook: coerceString(map.social_facebook),
        twitter: coerceString(map.social_twitter),
        instagram: coerceString(map.social_instagram),
      },
    }
  } catch (err) {
    console.error('[getCompany] failed:', err)
    return FALLBACK_COMPANY
  }
}

const companySlug = process.env.NEXT_PUBLIC_COMPANY_SLUG || 'plant-sanctuary'

const getCompanyCached = unstable_cache(fetchCompanyUncached, ['company', companySlug], {
  revalidate: 300,
})

/** Server-side brand record from site settings (includes `site_logo` synced from company logo). */
export async function getCompany(): Promise<Company> {
  return getCompanyCached()
}
