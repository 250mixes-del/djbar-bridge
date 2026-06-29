import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PortableText } from '@portabletext/react'
import { getEventBySlug } from '@/lib/queries'
import { urlFor } from '@/lib/sanity'
import ShareButtons from '@/components/ShareButtons'
import { cleanText } from '@/lib/utils'

export const revalidate = 60

const DAY_EN  = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MON_EN  = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE',
                  'JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER']
const DAY_JA  = ['日', '月', '火', '水', '木', '金', '土']
const MON_JA  = ['1','2','3','4','5','6','7','8','9','10','11','12']

function fmtHero(iso: string) {
  const d = new Date(iso)
  return `${DAY_EN[d.getUTCDay()]} ${d.getUTCDate()} ${MON_EN[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

function fmtCard(iso: string) {
  const d = new Date(iso)
  return `${DAY_EN[d.getUTCDay()]} ${d.getUTCDate()} ${MON_EN[d.getUTCMonth()].slice(0,3)} ${d.getUTCFullYear()}`
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event) notFound()

  const heroDate = fmtHero(event.date)
  const artists  = event.lineup?.filter((a: any) => a.name) ?? []
  const related  = event.related ?? []

  const bannerUrl = event.bannerImage
    ? urlFor(event.bannerImage).width(1920).height(1080).url()
    : null

  return (
    <>
      {/* ── KV ヒーロー ── */}
      <div className="event-kv" style={{ marginTop: '58px' }}>
        {bannerUrl && (
          <div className="event-kv__image" style={{ backgroundImage: `url(${bannerUrl})` }} />
        )}
        <div className="event-kv__overlay" />
        <div className="event-kv__head">
          <p className="event-kv__date">{heroDate}</p>
          <h1 className="event-kv__title">
            {event.isClosed ? 'CLOSE' : cleanText(event.title)}
          </h1>
          {event.subtitle && !event.isClosed && (
            <p className="event-kv__subtitle">– {cleanText(event.subtitle)} –</p>
          )}
        </div>
      </div>

      {/* ── Prev / Next ── */}
      <nav className="event-prevnext">
        {event.prev ? (
          <Link href={`/schedule/${event.prev.slug.current}`} className="event-prevnext__link">
            « 前のイベント
          </Link>
        ) : <span />}
        {event.next ? (
          <Link href={`/schedule/${event.next.slug.current}`} className="event-prevnext__link">
            次のイベント »
          </Link>
        ) : <span />}
      </nav>

      {/* ── 本文エリア ── */}
      <div className="event-body">

        {/* Line Up */}
        {artists.length > 0 && !event.isClosed && (
          <section className="event-lineup">
            <p className="event-lineup__label">Line Up</p>
            {artists.map((a: any, i: number) => (
              <p key={i} className="event-lineup__artist">
                {a.artistSlug ? (
                  <Link href={`/artist/${a.artistSlug}`} style={{ color: 'inherit' }}>
                    {a.name}
                  </Link>
                ) : a.name}
                {a.note && <span className="event-lineup__note"> ({a.note})</span>}
              </p>
            ))}
          </section>
        )}

        {/* メタ情報 */}
        {!event.isClosed && (event.openTime || event.doorPrice || event.genre) && (
          <dl className="event-meta">
            {event.openTime && (
              <div className="event-meta__row">
                <dt>OPEN</dt>
                <dd>{event.openTime}</dd>
              </div>
            )}
            {event.doorPrice && (
              <div className="event-meta__row">
                <dt>DOOR</dt>
                <dd>{event.doorPrice}</dd>
              </div>
            )}
            {event.genre && (
              <div className="event-meta__row">
                <dt>GENRE</dt>
                <dd>{event.genre}</dd>
              </div>
            )}
          </dl>
        )}

        {/* 説明文 */}
        {event.description && (
          <div className="event-description">
            <PortableText value={event.description} />
          </div>
        )}

        {/* アイキャッチ画像 */}
        {event.eyecatchImage && !event.isClosed && (
          <div className="event-eyecatch">
            <img
              src={urlFor(event.eyecatchImage).width(600).url()}
              alt={cleanText(event.title)}
            />
          </div>
        )}

        {/* シェアボタン */}
        <div className="event-share">
          <ShareButtons />
        </div>

        {/* アーティスト写真 */}
        {artists.some((a: any) => a.photo) && (
          <div className="event-artists">
            {artists.filter((a: any) => a.photo).map((a: any, i: number) => (
              <div key={i} className="event-artist">
                {a.artistSlug ? (
                  <Link href={`/artist/${a.artistSlug}`}>
                    <img
                      className="event-artist__photo"
                      src={urlFor(a.photo).width(300).height(300).url()}
                      alt={a.name}
                    />
                    <p className="event-artist__name">{a.name}</p>
                  </Link>
                ) : (
                  <>
                    <img
                      className="event-artist__photo"
                      src={urlFor(a.photo).width(300).height(300).url()}
                      alt={a.name}
                    />
                    <p className="event-artist__name">{a.name}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── 関連イベントグリッド（全幅） ── */}
      {related.length > 0 && (
        <div className="event-grid-wrap">
          <div className="event-grid">
            {related.map((ev: any) => {
              const img = ev.eyecatchImage || ev.bannerImage
              const lineup = ev.lineup?.map((a: any) => a.name).filter(Boolean) ?? []
              return (
                <Link key={ev._id} href={`/schedule/${ev.slug.current}`} className="event-grid__item">
                  {img && (
                    <div
                      className="event-grid__bg"
                      style={{ backgroundImage: `url(${urlFor(img).width(600).height(600).url()})` }}
                    />
                  )}
                  <div className="event-grid__overlay" />
                  <div className="event-grid__info">
                    <p className="event-grid__subtitle">{cleanText(ev.subtitle)}</p>
                    <p className="event-grid__title">{cleanText(ev.title)}</p>
                    <p className="event-grid__date">{fmtCard(ev.date)}</p>
                    {lineup.length > 0 && (
                      <p className="event-grid__lineup">{lineup.join('　')}</p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
