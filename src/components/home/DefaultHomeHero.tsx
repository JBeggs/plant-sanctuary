import SafeImage from '@/components/media/SafeImage'
import type { Company } from '@/lib/company-shared'
import { STOREFRONT } from '@/lib/storefront-copy'
import HomeHeroActions from '@/components/home/HomeHeroActions'

const HERO_SECTION_LAYOUT =
  'relative overflow-hidden flex flex-col justify-center min-h-[24rem] sm:min-h-[28rem] md:min-h-[32rem]'

export default function DefaultHomeHero({ company }: { company: Company }) {
  return (
    <section className={HERO_SECTION_LAYOUT}>
      <div className="absolute inset-0">
        <SafeImage
          src={company.heroImageUrl}
          alt=""
          kind="hero"
          fill
          priority
          className="absolute inset-0"
          imgClassName="object-cover"
        />
        <div className="absolute inset-0 hero-gradient-overlay" aria-hidden />
      </div>

      <div className="relative container-wide py-20 md:py-28 text-on-brand w-full">
        <div className="max-w-3xl">
          <p className="text-base md:text-lg uppercase tracking-[0.2em] text-on-brand-muted mb-4">
            {STOREFRONT.tagline}
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-playfair mb-6">
            {STOREFRONT.heroHeadline}
          </h1>
          <p className="text-lg md:text-xl text-on-brand-muted mb-8 max-w-2xl leading-relaxed">
            {STOREFRONT.heroSubheadline}
          </p>
          <HomeHeroActions />
        </div>
      </div>
    </section>
  )
}