import Link from 'next/link'
import { getUpcomingEvents, getLatestNews, getVenueInfo } from '@/lib/queries'
import { urlFor } from '@/lib/sanity'
import { cleanText } from '@/lib/utils'

export const revalidate = 60

const DAY_EN  = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MON_EN  = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE',
                  'JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER']

function fmtDate(iso: string) {
  const d = new Date(iso)
  return `${DAY_EN[d.getUTCDay()]} ${d.getUTCDate()} ${MON_EN[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

function dowSuffix(iso: string) {
  const dow = new Date(iso).getUTCDay()
  return dow === 0 ? 'sun' : dow === 5 ? 'fri' : dow === 6 ? 'sat' : ''
}

export default async function HomePage() {
  const [events, news, venue] = await Promise.all([
    getUpcomingEvents(8),
    getLatestNews(3),
    getVenueInfo(),
  ])

  const topEvents = events.slice(0, 4)
  const logoUrl = venue?.logo ? urlFor(venue.logo).height(160).url() : null

  return (
    <>
      {/* ── セクション1: ロゴ + 直近イベント4件（5列グリッド） ── */}
      <section className="top-events">
        {/* ロゴカード */}
        <div className="top-events__logo-card">
          {logoUrl ? (
            <img src={logoUrl} alt={venue?.name || 'DJ BAR Bridge'} className="top-events__logo-img" />
          ) : (
            <div className="top-events__logo-text">
              <span>Bridge</span>
              <span>DJ BAR</span>
              <span>SHINJUKU</span>
            </div>
          )}
        </div>

        {/* イベントカード × 4 */}
        {topEvents.map((ev: any) => {
          const img    = ev.eyecatchImage || ev.bannerImage
          const sf     = dowSuffix(ev.date)
          const lineup = ev.lineup?.map((a: any) => a.name).filter(Boolean) ?? []
          return (
            <Link
              key={ev._id}
              href={`/schedule/${ev.slug.current}`}
              className={`top-event-card${sf ? ` top-event-card--${sf}` : ''}`}
            >
              {img ? (
                <img
                  className="top-event-card__img"
                  src={urlFor(img).width(400).height(400).url()}
                  alt={cleanText(ev.title)}
                />
              ) : (
                <div className="top-event-card__img top-event-card__img--empty" />
              )}
              <div className="top-event-card__info">
                <p className="top-event-card__date">{fmtDate(ev.date)}</p>
                {ev.isClosed ? (
                  <p className="top-event-card__status">CLOSE</p>
                ) : (
                  <>
                    {ev.openTime && (
                      <p className="top-event-card__open">OPEN {ev.openTime}</p>
                    )}
                    {lineup.map((name: string, i: number) => (
                      <p key={i} className="top-event-card__artist">{name}</p>
                    ))}
                  </>
                )}
              </div>
            </Link>
          )
        })}
      </section>

      {/* ── セクション2: 検索バー ── */}
      <section className="top-search">
        <div className="top-search__inner">
          <p className="top-search__label">Event &amp; Artist 検索</p>
          <form action="/search" method="GET" className="top-search__form">
            <input
              type="text"
              name="q"
              placeholder="Search here..."
              className="top-search__input"
            />
            <button type="submit" className="top-search__btn" aria-label="検索">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
            </button>
          </form>
        </div>
      </section>

      {/* ── セクション3: What's New（3列グリッド） ── */}
      {news.length > 0 && (
        <section className="news-section">
          <h2 className="news-section__title">What&apos;s New</h2>
          <div className="news-grid">
            {news.map((item: any) => (
              <Link key={item._id} href={`/news/${item.slug.current}`} className="news-card">
                {item.mainImage && (
                  <img
                    className="news-card__image"
                    src={urlFor(item.mainImage).width(560).height(374).url()}
                    alt={item.title}
                  />
                )}
                <div className="news-card__body">
                  <h3 className="news-card__title">{item.title}</h3>
                  <p className="news-card__date">
                    {new Date(item.publishedAt).toLocaleDateString('ja-JP', {
                      year: 'numeric', month: '2-digit', day: '2-digit'
                    })}
                  </p>
                  {item.excerpt && (
                    <p className="news-card__excerpt">{item.excerpt}</p>
                  )}
                  <p className="news-card__more">Read More »</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── セクション4: About ── */}
      <section className="about-section">
        <div className="about-section__inner">
          <div className="about-section__logo-wrap">
            {logoUrl ? (
              <img src={logoUrl} alt={venue?.name} className="about-section__logo-img" />
            ) : (
              <div className="about-section__logo-placeholder">
                <span>Bridge</span>
                <span>DJ BAR</span>
                <span>SHINJUKU</span>
              </div>
            )}
          </div>
          <div className="about-section__text">
            <p className="about-section__catchphrase">
              Good Music, Good Cocktails, Good Vibes.<br />
              そして美しい大人たちが、つながる。
            </p>
            <div className="about-section__body">
              <p>東京の入り口新宿に新しい遊び場が誕生<br />
              外国人も日本人も、すべてを受け入れるこの街に、ジャンルの境地を超えた音楽を新たな感性で表現し、躍動と高揚を呼び覚ますDJ BAR Bridge。</p>
              <p>トップDJたちが繰り出す極上のグループに身体を預け、魅力的な人との会話を楽しし、遊びを知る大人たちにとって、これほど無尽蔵な特質はありません。カジュアルな気分で遊びに来てください。</p>
              <p>Good Music, Good Cocktails, Good Vibes.<br />
              And beautiful adults are connected.</p>
              <p>A new playground is born in Shinjuku, the gateway to Tokyo
              DJ BAR Bridge expresses music that transcends the boundaries of genres with a new sensibility and evokes excitement in this city that accepts all foreigners and Japanese, Tokyoites and locals.</p>
              <p>Shake your body to the finest grooves played by top DJs and enjoy conversations with attractive people. For adults who know how to play, there is no more luxurious time than this. Please come and visit us in a casual mood.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── セクション5: SNS ── */}
      {venue?.socialLinks && (
        <section className="social-section">
          {venue.socialLinks.instagram && (
            <a href={venue.socialLinks.instagram} className="social-item" target="_blank" rel="noopener noreferrer">
              <span className="social-item__icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                </svg>
              </span>
              <span className="social-item__label">INSTAGRAM</span>
            </a>
          )}
          {venue.socialLinks.twitter && (
            <a href={venue.socialLinks.twitter} className="social-item" target="_blank" rel="noopener noreferrer">
              <span className="social-item__icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </span>
              <span className="social-item__label">TWITTER</span>
            </a>
          )}
          {venue.socialLinks.facebook && (
            <a href={venue.socialLinks.facebook} className="social-item" target="_blank" rel="noopener noreferrer">
              <span className="social-item__icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </span>
              <span className="social-item__label">FACEBOOK</span>
            </a>
          )}
        </section>
      )}
    </>
  )
}
