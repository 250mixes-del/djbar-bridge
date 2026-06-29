import Link from 'next/link'
import { getLatestNews } from '@/lib/queries'
import { urlFor } from '@/lib/sanity'

export const revalidate = 60

export default async function NewsPage() {
  const news = await getLatestNews(20)

  return (
    <section className="news-list" style={{ marginTop: '64px' }}>
      <h1 className="page-title">News</h1>

      {news.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>ニュースはまだありません。</p>
      ) : (
        news.map((item: any) => (
          <Link key={item._id} href={`/news/${item.slug.current}`} className="news-item">
            {item.mainImage && (
              <img
                className="news-item__image"
                src={urlFor(item.mainImage).width(400).height(260).url()}
                alt={item.title}
              />
            )}
            <div className="news-item__body">
              <div className="news-item__date">
                {new Date(item.publishedAt).toLocaleDateString('ja-JP')}
              </div>
              <div className="news-item__title">{item.title}</div>
            </div>
          </Link>
        ))
      )}
    </section>
  )
}
