import Link from 'next/link'
import { serverNewsApi } from '@/lib/api-server'
import PageHero from '@/components/hero/PageHero'
import { STOREFRONT } from '@/lib/storefront-copy'

async function getAboutContent() {
  try {
    const articlesData = await serverNewsApi.articles.getBySlug('about')
    const articles = Array.isArray(articlesData)
      ? articlesData
      : (articlesData as { results?: unknown[] })?.results || []
    return (articles as { content?: string }[])[0] || null
  } catch (error) {
    console.error('Error fetching about content:', error)
    return null
  }
}

export default async function AboutPage() {
  const aboutArticle = await getAboutContent()

  return (
    <div className="min-h-screen bg-forest-background">
      <PageHero pageSlug="about" fallback={null} />

      <section className="py-16">
        <div className="container-narrow px-4">
          {aboutArticle?.content ? (
            <div className="article-content" dangerouslySetInnerHTML={{ __html: aboutArticle.content }} />
          ) : (
            <AboutFallback />
          )}
        </div>
      </section>

      <section className="py-16 bg-brand-band text-on-brand">
        <div className="container-wide text-center px-4">
          <h2 className="text-3xl font-bold font-playfair mb-4">Shop indoor plants &amp; succulents</h2>
          <p className="text-lg text-on-brand-muted mb-8 max-w-2xl mx-auto">
            Delivery is included in every price — courier-safe packing nationwide.
          </p>
          <Link href="/products" className="btn btn-gold text-lg px-8 py-3 min-h-11 inline-flex">
            Shop Plants
          </Link>
        </div>
      </section>
    </div>
  )
}

function AboutFallback() {
  return (
    <div className="prose prose-lg max-w-none">
      <p className="text-lg text-text-light leading-relaxed">{STOREFRONT.aboutParagraph}</p>
    </div>
  )
}