import { SITE_CONTACT, SITE_CONTACT_FOOTER_PHONE } from '@/lib/site-contact'

export function isBlankContactField(value: unknown): boolean {
  return typeof value !== 'string' || value.trim() === ''
}

/** True when address is empty or only a short country/region code (e.g. "ZA"). */
export function isPlaceholderContactAddress(value: unknown): boolean {
  if (isBlankContactField(value)) return true
  const trimmed = String(value).trim()
  if (/^[A-Za-z]{2}$/.test(trimmed)) return true
  return false
}

export function resolvePublicContactPhone(value: unknown): string {
  return isBlankContactField(value) ? SITE_CONTACT_FOOTER_PHONE : String(value).trim()
}

export function resolvePublicContactAddress(value: unknown): string {
  return isPlaceholderContactAddress(value) ? SITE_CONTACT.address : String(value).trim()
}

export function resolvePublicContactFields(settings: {
  phone?: unknown
  address?: unknown
}): { phone: string; address: string } {
  return {
    phone: resolvePublicContactPhone(settings.phone),
    address: resolvePublicContactAddress(settings.address),
  }
}