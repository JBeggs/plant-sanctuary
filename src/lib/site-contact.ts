/** Public storefront contact details (single source of truth). */
export const SITE_CONTACT = {
  email: 'django.python.pro@gmail.com',
  phoneDisplay: '072 523 5515',
  phoneE164: '+27 72 523 5515',
  phoneWhatsApp: '072 523 5515',
  address: '6 Paddle Power Rd, Broederstroom, Brits, North West, South Africa',
  collectionLine:
    '6 Paddle Power Rd, Broederstroom, Brits, North West, South Africa',
} as const

export const SITE_CONTACT_FOOTER_PHONE = `${SITE_CONTACT.phoneDisplay} (${SITE_CONTACT.phoneE164})`