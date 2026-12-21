import { STOREFRONT } from '@/lib/storefront-copy'

export default function TrustStrip() {
  return (
    <section className="border-b border-border bg-surface" aria-label="Why shop with us">
      <div className="container-wide py-8 md:py-10">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {STOREFRONT.trustStrip.map((item) => (
            <li key={item.title} className="text-center sm:text-left">
              <h2 className="font-semibold font-playfair text-text text-base md:text-lg mb-2">
                {item.title}
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}