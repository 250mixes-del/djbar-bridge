import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PortableText } from '@portabletext/react'
import { getArtistBySlug } from '@/lib/queries'
import { urlFor } from '@/lib/sanity'
import { cleanText } from '@/lib/utils'

export const revalidate = 300

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const artist = await getArtistBySlug(slug)

  if (!artist) notFound()

  const DAY_JA = ['日', '月', '火', '水', '木', '金', '土']
  const upcoming = artist.events?.filter((e: any) => !e.isClosed) ?? []

  return (
    <article className="artist-detail">
      <div className="artist-detail__header">
        {artist.photo ? (
          <img
            className="artist-detail__photo"
            src={urlFor(artist.photo).width(400).height(400).url()}
            alt={artist.name}
          />
        ) : (
          <div className="artist-detail__photo artist-detail__photo--placeholder">
            {artist.name[0]}
          </div>
        )}

        <div className="artist-detail__meta">
          <h1 className="artist-detail__name">{artist.name}</h1>

          {artist.socialLinks && (
            <div className="artist-detail__social">
              {artist.socialLinks.twitter && (
                <a href={artist.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="artist-detail__social-link">
                  X (Twitter)
                </a>
              )}
              {artist.socialLinks.instagram && (
                <a href={artist.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="artist-detail__social-link">
                  Instagram
                </a>
              )}
              {artist.socialLinks.soundcloud && (
                <a href={artist.socialLinks.soundcloud} target="_blank" rel="noopener noreferrer" className="artist-detail__social-link">
                  SoundCloud
                </a>
              )}
              {artist.socialLinks.mixcloud && (
                <a href={artist.socialLinks.mixcloud} target="_blank" rel="noopener noreferrer" className="artist-detail__social-link">
                  Mixcloud
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {artist.bio && (
        <div className="artist-detail__bio">
          <PortableText value={artist.bio} />
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="artist-detail__events">
          <h2 className="artist-detail__events-title">Schedule</h2>
          <div className="event-list" style={{ padding: 0 }}>
            {upcoming.map((event: any) => {
              const d = new Date(event.date)
              const dow = DAY_JA[d.getUTCDay()]
              const dd  = String(d.getUTCDate()).padStart(2, '0')
              const mm  = d.getUTCMonth() + 1
              return (
                <Link
                  key={event._id}
                  href={`/schedule/${event.slug.current}`}
                  className="event-card"
                >
                  {event.eyecatchImage ? (
                    <img
                      className="event-card__image"
                      src={urlFor(event.eyecatchImage).width(160).height(160).url()}
                      alt={cleanText(event.title)}
                    />
                  ) : (
                    <div className="event-card__image event-card__image--empty" />
                  )}
                  <div className="event-card__body">
                    <p className="event-card__date-line">
                      <span className="event-card__dow">{dow}</span>
                      <span className="event-card__dd">{dd}</span>
                      <span className="event-card__mm">{mm}月</span>
                    </p>
                    <p className="event-card__title">{cleanText(event.title)}</p>
                    {event.subtitle && (
                      <p className="event-card__subtitle">– {cleanText(event.subtitle)} –</p>
                    )}
                    {event.openTime && (
                      <p className="event-card__open">OPEN {event.openTime}</p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <nav className="artist-detail__nav">
        <Link href="/artist">← Artist一覧へ戻る</Link>
      </nav>
    </article>
  )
}
