import { describe, expect, it } from 'vitest'
import {
  isPlaceholderContactAddress,
  resolvePublicContactAddress,
  resolvePublicContactPhone,
  resolvePublicContactFields,
} from './normalize-contact'
import { SITE_CONTACT, SITE_CONTACT_FOOTER_PHONE } from './site-contact'

describe('normalize-contact', () => {
  it('uses SITE_CONTACT phone when backend phone is blank', () => {
    expect(resolvePublicContactPhone('')).toBe(SITE_CONTACT_FOOTER_PHONE)
    expect(resolvePublicContactPhone('   ')).toBe(SITE_CONTACT_FOOTER_PHONE)
    expect(resolvePublicContactPhone('+27 82 123 4567')).toBe('+27 82 123 4567')
  })

  it('uses SITE_CONTACT address when backend address is blank or country code only', () => {
    expect(isPlaceholderContactAddress('ZA')).toBe(true)
    expect(isPlaceholderContactAddress('za')).toBe(true)
    expect(resolvePublicContactAddress('')).toBe(SITE_CONTACT.address)
    expect(resolvePublicContactAddress('ZA')).toBe(SITE_CONTACT.address)
    expect(resolvePublicContactAddress(SITE_CONTACT.address)).toBe(SITE_CONTACT.address)
  })

  it('normalizes contact fields together like live backend settings', () => {
    const result = resolvePublicContactFields({
      phone: '',
      address: 'ZA',
    })
    expect(result.phone).toBe(SITE_CONTACT_FOOTER_PHONE)
    expect(result.address).toBe(SITE_CONTACT.address)
  })
})