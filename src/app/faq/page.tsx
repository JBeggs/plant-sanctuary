import Link from 'next/link'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { STOREFRONT } from '@/lib/storefront-copy'
import { SITE_CONTACT } from '@/lib/site-contact'

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-forest-background">
      <section className="py-12 bg-brand-band text-on-brand">
        <div className="container-wide px-4">
          <h1 className="text-3xl md:text-4xl font-bold font-playfair mb-2">
            Delivery &amp; Collection
          </h1>
          <p className="text-lg text-on-brand-muted">
            Courier delivery, collection in Broederstroom, and secure Yoco checkout
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container-narrow px-4">
          <div className="space-y-4">
            {STOREFRONT.deliveryFaqs.map((faq) => (
              <details key={faq.question} className="card group">
                <summary className="p-6 cursor-pointer list-none flex items-center justify-between min-h-11">
                  <h2 className="font-semibold text-text pr-4 text-left">{faq.question}</h2>
                  <ChevronDown className="w-5 h-5 text-text-muted flex-shrink-0 group-open:hidden" />
                  <ChevronUp className="w-5 h-5 text-text-muted flex-shrink-0 hidden group-open:block" />
                </summary>
                <div className="px-6 pb-6 pt-0">
                  <p className="text-text-light">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>

          <div className="mt-12 text-center p-8 bg-surface rounded-lg border border-border">
            <h2 className="text-xl font-semibold font-playfair text-text mb-2">
              Still have questions?
            </h2>
            <p className="text-text-muted mb-4">
              Email {SITE_CONTACT.email} or WhatsApp {SITE_CONTACT.phoneWhatsApp}.
            </p>
            <Link href="/contact" className="btn btn-primary min-h-11 inline-flex items-center px-6">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}