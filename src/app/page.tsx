import type { ReactNode } from 'react'
import Link from 'next/link'
import { serverEcommerceApi } from '@/lib/api-server'
import { getCompany } from '@/lib/company'
import { Product } from '@/lib/types'
import { ArrowRight, Home, Leaf, Sprout, Package } from 'lucide-react'
import PageHero from '@/components/hero/PageHero'
import DefaultHomeHero from '@/components/home/DefaultHomeHero'
import TrustStrip from '@/components/home/TrustStrip'
import { CATALOG_CATEGORIES, STOREFRONT } from '@/lib/storefront-copy'

async function getHomeData() {
  try {
    const settled = await Promise.allSettled([
      serverEcommerceApi.products.list({ is_active: true }),
      serverEcommerceApi.products.list({
        is_active: true,
        category: CATALOG_CATEGORIES.indoorPlants,
        exclude_featured: true,
        page_size: 20,
      }),
      serverEcommerceApi.products.list({
        is_active: true,
        category: CATALOG_CATEGORIES.succulentsCacti,
        exclude_featured: true,
        page_size: 20,
      }),
      serverEcommerceApi.products.list({
        is_active: true,
        category: CATALOG_CATEGORIES.plantPotCombos,
        page_size: 20,
      }),
    ])

    const SHELF_LABELS = ['products', 'indoor', 'succulents', 'combos'] as const
    const failures = settled
      .map((s, i) =>
        s.status === 'rejected'
          ? { shelf: SHELF_LABELS[i], reason: (s as PromiseRejectedResult).reason }
          : null,
      )
      .filter(Boolean)
    if (failures.length) {
      console.error('[home] some SSR fetches failed; rendering remaining shelves', failures)
    }

    const valueOrEmpty = (i: number): unknown =>
      settled[i].status === 'fulfilled'
        ? (settled[i] as PromiseFulfilledResult<unknown>).value
        : []

    const [productsData, indoorData, succulentsData, combosData] = settled.map((_, i) =>
      valueOrEmpty(i),
    )

    const unpack = (data: unknown) =>
      Array.isArray(data)
        ? data
        : (data as { data?: unknown[]; results?: unknown[] })?.data ||
          (data as { results?: unknown[] })?.results ||
          []

    const products = unpack(productsData) as Product[]
    const indoorProducts = unpack(indoorData) as Product[]
    const succulentsProducts = unpack(succulentsData) as Product[]
    const comboProducts = unpack(combosData) as Product[]

    return {
      featuredProducts: products.filter((p) => p.featured).slice(0, 8),
      allProducts: products.slice(0, 8),
      indoorProducts: indoorProducts.filter((p) => p.status !== 'archived').slice(0, 6),
      succulentsProducts: succulentsProducts.filter((p) => p.status !== 'archived').slice(0, 6),
      comboProducts: comboProducts.filter((p) => p.status !== 'archived').slice(0, 6),
    }
  } catch (error) {
    console.error('Error fetching home data:', error)
    return {
      featuredProducts: [],
      allProducts: [],
      indoorProducts: [],
      succulentsProducts: [],
      comboProducts: [],
    }
  }
}

function ProductShelf({
  products,
  title,
  intro,
  viewAllHref,
  btnVariant,
  tagLabel,
  tagIcon,
}: {
  products: Product[]
  title: string
  intro: string
  viewAllHref: string
  btnVariant: 'primary' | 'secondary'
  tagLabel?: string
  tagIcon?: ReactNode
}) {
  if (products.length === 0) return null
  const btnClass = btnVariant === 'primary' ? 'btn btn-primary' : 'btn btn-secondary'

  return (
    <section className="py-16 bg-forest-background even:bg-surface">
      <div className="container-wide">
        <div className="section-header">
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="text-text-muted mt-1 max-w-2xl">{intro}</p>
          </div>
          <Link href={viewAllHref} className={btnClass}>
            View All <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group relative flex flex-col product-card-forest"
            >
              <div className="relative overflow-hidden aspect-square">
                {product.featured_image?.file_url || (product as { image?: string }).image ? (
                  <img
                    src={product.featured_image?.file_url || (product as { image?: string }).image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-forest-background flex items-center justify-center">
                    <Leaf className="w-12 h-12 text-forest-primary/30" />
                  </div>
                )}
                {tagLabel && (
                  <span className="tag tag-featured absolute top-2 left-2 shadow-sm flex items-center gap-1">
                    {tagIcon}
                    {tagLabel}
                  </span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-semibold text-text group-hover:text-forest-primary transition-colors line-clamp-1">
                  {product.name}
                </h3>
                <p className="text-sm text-text-muted mt-1 line-clamp-2 flex-1">{product.description}</p>
                <div className="mt-3 flex items-center justify-between pt-3 border-t border-border">
                  <span className="price">R{Number(product.price).toFixed(2)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default async function HomePage() {
  const company = await getCompany()
  const homeData = await getHomeData()
  const { featuredProducts, allProducts, indoorProducts, succulentsProducts, comboProducts } =
    homeData
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : allProducts
  const { categories } = STOREFRONT

  return (
    <div className="min-h-screen">
      <PageHero pageSlug="home" fallback={<DefaultHomeHero company={company} />} />
      <TrustStrip />

      {displayProducts.length > 0 && (
        <section className="py-16 bg-surface">
          <div className="container-wide">
            <div className="section-header">
              <div>
                <h2 className="section-title">Featured Plants</h2>
                <p className="text-text-muted mt-1">Courier-safe favourites with delivery included</p>
              </div>
              <Link href="/products" className="btn btn-secondary">
                View All <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>

            <div className="product-grid">
              {displayProducts.map((product: Product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group relative flex flex-col product-card-forest"
                >
                  <div className="relative overflow-hidden aspect-square">
                    {product.featured_image?.file_url || (product as { image?: string }).image ? (
                      <img
                        src={
                          product.featured_image?.file_url || (product as { image?: string }).image
                        }
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-forest-background flex items-center justify-center">
                        <Leaf className="w-12 h-12 text-forest-primary/30" />
                      </div>
                    )}
                    {product.featured && (
                      <span className="tag tag-featured absolute top-2 right-2 shadow-sm">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-semibold text-text group-hover:text-forest-primary transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-sm text-text-muted mt-1 line-clamp-2 flex-1">
                      {product.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between pt-3 border-t border-border">
                      <span className="price">R{Number(product.price).toFixed(2)}</span>
                      {product.compare_at_price &&
                        Number(product.compare_at_price) > Number(product.price) && (
                          <span className="price-original">
                            R{Number(product.compare_at_price).toFixed(2)}
                          </span>
                        )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <ProductShelf
        products={indoorProducts}
        title={categories.indoor.title}
        intro={categories.indoor.intro}
        viewAllHref={`/products?category=${CATALOG_CATEGORIES.indoorPlants}`}
        btnVariant="primary"
        tagLabel="Indoor"
        tagIcon={<Home className="w-3 h-3" />}
      />

      <ProductShelf
        products={succulentsProducts}
        title={categories.succulents.title}
        intro={categories.succulents.intro}
        viewAllHref={`/products?category=${CATALOG_CATEGORIES.succulentsCacti}`}
        btnVariant="secondary"
        tagLabel="Succulents"
        tagIcon={<Sprout className="w-3 h-3" />}
      />

      <ProductShelf
        products={comboProducts}
        title={categories.combos.title}
        intro={categories.combos.intro}
        viewAllHref={STOREFRONT.combosProductsHref}
        btnVariant="primary"
        tagLabel="Combo"
        tagIcon={<Package className="w-3 h-3" />}
      />

      {displayProducts.length === 0 && (
        <section className="py-16 bg-forest-background">
          <div className="container-wide text-center">
            <Leaf className="w-16 h-16 mx-auto mb-4 text-forest-primary/30" />
            <h2 className="section-title mb-2">Plants Coming Soon</h2>
            <p className="text-text-muted mb-6">
              We&apos;re preparing our collection. Check back soon!
            </p>
            <Link href="/contact" className="btn btn-primary min-h-11">
              Get Notified
            </Link>
          </div>
        </section>
      )}

      <section className="py-16 bg-gradient-to-r from-brand-band to-brand-band-dark text-on-brand">
        <div className="container-wide text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold font-playfair mb-4">Join Our Community</h2>
          <p className="text-lg text-on-brand-muted mb-8 max-w-2xl mx-auto">
            Be the first to hear about new plants, combos, and delivery updates.
          </p>
          <Link
            href="/register"
            className="btn bg-forest-accent hover:bg-forest-accent-dark text-lg px-8 py-3 min-h-11 inline-flex"
          >
            Create an Account
          </Link>
        </div>
      </section>
    </div>
  )
}