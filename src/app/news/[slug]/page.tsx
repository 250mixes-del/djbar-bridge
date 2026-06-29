import { notFound } from 'next/navigation'
import { PortableText } from '@portabletext/react'
import { getNewsBySlug } from '@/lib/queries'
import { urlFor } from '@/lib/sanity'

export const revalidate = 60

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getNewsBySlug(slug)

  if (!article) notFound()

  return (
    <article className="event-detail">
      <div className="event-detail__date">
        {new Date(article.publishedAt).toLocaleDateString('ja-JP')}
      </div>

      <h1 className="event-detail__title">{article.title}</h1>

      {article.mainImage && (
        <img
          className="event-detail__banner"
          src={urlFor(article.mainImage).width(800).url()}
          alt={article.title}
        />
      )}

      {article.body && (
        <div style={{ lineHeight: '1.8' }}>
          <PortableText value={article.body} />
        </div>
      )}
    </article>
  )
}
