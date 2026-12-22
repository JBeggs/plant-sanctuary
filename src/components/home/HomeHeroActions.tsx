import Link from 'next/link'
import { Leaf } from 'lucide-react'
import { STOREFRONT } from '@/lib/storefront-copy'

export default function HomeHeroActions() {
  return (
    <div className="flex flex-wrap gap-3 sm:gap-4">
      <Link
        href="/products"
        className="btn min-h-11 bg-forest-accent text-text-inverse hover:bg-forest-accent-dark"
      >
        <Leaf className="w-5 h-5 mr-2" />
        {STOREFRONT.ctaShopPlants}
      </Link>
      <Link href={STOREFRONT.combosProductsHref} className="btn btn-hero-chip min-h-11">
        {STOREFRONT.ctaShopCombos}
      </Link>
    </div>
  )
}