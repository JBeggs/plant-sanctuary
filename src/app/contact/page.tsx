import { serverNewsApi } from '@/lib/api-server'
import { resolvePublicContactEmail } from '@/lib/platform-contact-email'
import { SITE_CONTACT, SITE_CONTACT_FOOTER_PHONE } from '@/lib/site-contact'
import {
  resolvePublicContactAddress,
  resolvePublicContactPhone,
} from '@/lib/normalize-contact'
import PageHero from '@/components/hero/PageHero'
import ContactForm from './ContactForm'

async function getContactData() {
  try {
    const settingsData: any = await serverNewsApi.siteSettings.list()
    const settingsArray = Array.isArray(settingsData) ? settingsData : (settingsData?.results || [])
    const settingsMap: Record<string, any> = {}
    settingsArray.forEach((setting: any) => {
      try {
        settingsMap[setting.key] = setting.type === 'json'
          ? JSON.parse(setting.value)
          : setting.value
      } catch {
        settingsMap[setting.key] = setting.value
      }
    })
    const businessHours = (typeof settingsMap.business_hours === 'object' && settingsMap.business_hours)
      ? settingsMap.business_hours
      : {}
    const hoursFormatted: Record<string, string> = {}
    for (const [day, val] of Object.entries(businessHours)) {
      if (typeof val === 'string') hoursFormatted[day] = val
      else if (val && typeof val === 'object' && !Array.isArray(val)) {
        const o = val as { open?: string; close?: string; closed?: boolean }
        if (o.closed) hoursFormatted[day] = 'Closed'
        else if (o.open && o.close) hoursFormatted[day] = `${o.open} - ${o.close}`
        else hoursFormatted[day] = ''
      }
    }
    const phone = resolvePublicContactPhone(settingsMap.contact_phone)
    const address = resolvePublicContactAddress(settingsMap.contact_address)
    return {
      contact: {
        email: resolvePublicContactEmail(settingsMap.contact_email || '', settingsMap),
        phone,
        address,
      },
      businessHours: hoursFormatted,
    }
  } catch (error) {
    console.error('Error fetching contact data:', error)
    return {
      contact: {
        email: SITE_CONTACT.email,
        phone: SITE_CONTACT_FOOTER_PHONE,
        address: SITE_CONTACT.address,
      },
      businessHours: {},
    }
  }
}

export default async function ContactPage() {
  const { contact, businessHours } = await getContactData()

  return (
    <div className="min-h-screen bg-forest-background">
      <PageHero pageSlug="contact" fallback={null} />
      <section className="py-12">
        <div className="container-wide">
          <ContactForm contact={contact} businessHours={businessHours} />
        </div>
      </section>
    </div>
  )
}
