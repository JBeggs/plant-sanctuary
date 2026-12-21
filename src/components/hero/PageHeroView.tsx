import Link from 'next/link'
import SafeImage from '@/components/media/SafeImage'
import type { PageHero } from '@/lib/page-hero'
import type { Company } from '@/lib/company-shared'
import { STOREFRONT } from '@/lib/storefront-copy'
import HomeHeroActions from '@/components/home/HomeHeroActions'

const HERO_SECTION_LAYOUT =
  'relative overflow-hidden flex flex-col justify-center min-h-[24rem] sm:min-h-[28rem] md:min-h-[32rem]'

export default function PageHeroView({
  hero,
  pageSlug,
  company: _company,
}: {
  hero: PageHero
  pageSlug: string
  company?: Company
}) {
  const isHome = pageSlug === 'home'
  const hasCta = Boolean(hero.ctaLabel && hero.ctaHref)

  const heading = isHome
    ? STOREFRONT.heroHeadline
    : hero.title?.trim() || null

  return (
    <section className={HERO_SECTION_LAYOUT}>
      <div className="absolute inset-0">
        <SafeImage
          src={hero.imageUrl}
          alt=""
          kind="hero"
          fill
          priority
          className="absolute inset-0"
          imgClassName="object-cover"
        />
        <div className="absolute inset-0 hero-gradient-overlay" aria-hidden />
      </div>

      <div className="relative container-wide py-24 md:py-32 text-on-brand w-full">
        <div className="max-w-2xl">
          {isHome ? (
            <>
              <p className="text-base md:text-lg uppercase tracking-[0.25em] text-on-brand-muted mb-6">
                {STOREFRONT.tagline}
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-playfair mb-4">
                {heading}
              </h1>
              <p className="text-lg md:text-xl text-on-brand-muted mb-8 max-w-xl leading-relaxed">
                {STOREFRONT.heroSubheadline}
              </p>
              <div className="flex flex-col gap-4">
                {hasCta && (
                  <div>
                    <Link href={hero.ctaHref!} className="btn btn-hero-chip text-base px-6 py-3 min-h-11 inline-flex">
                      {hero.ctaLabel}
                    </Link>
                  </div>
                )}
                <HomeHeroActions />
              </div>
            </>
          ) : (
            <>
              {heading && (
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-playfair mb-4">{heading}</h1>
              )}
              {hero.subtitle?.trim() && (
                <p className="text-lg md:text-xl text-on-brand-muted mb-8 max-w-xl">{hero.subtitle}</p>
              )}
              {hasCta && (
                <div className="flex flex-wrap gap-4">
                  <Link
                    href={hero.ctaHref!}
                    className="btn bg-forest-accent text-text-inverse hover:bg-forest-accent-dark text-base px-6 py-3 min-h-11"
                  >
                    {hero.ctaLabel}
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}