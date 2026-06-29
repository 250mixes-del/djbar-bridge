import Link from 'next/link'

type Venue = {
  name: string
  logo?: any
  address?: string
  socialLinks?: { twitter?: string; facebook?: string; instagram?: string }
}

function logoUrl(logo: any): string | null {
  if (!logo?.asset) return null
  const ref: string = logo.asset._ref || ''
  const [, id, dim, ext] = ref.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/) || []
  if (!id) return null
  return `https://cdn.sanity.io/images/ww3cl57h/production/${id}-${dim}.${ext}`
}

const AFFILIATE_LINKS = [
  { label: 'ROOMS',          href: 'https://www.globalhearts.co.jp/' },
  { label: 'WREP',           href: 'https://djbar-bridge.com/wrep/' },
  { label: 'ENTER',          href: 'https://djbar-enter.com/shibuya/' },
  { label: 'Studio Mission', href: 'https://studiomission.jp/' },
  { label: 'Studio Freedom', href: 'https://studiofreedom.jp/' },
  { label: 'Bridge Shibuya', href: 'https://djbar-bridge.com/shibuya/' },
]

export default function Footer({ venue }: { venue: Venue }) {
  const year   = new Date().getFullYear()
  const imgUrl = venue?.logo ? logoUrl(venue.logo) : null

  return (
    <footer className="footer">
      {/* ── ロゴ + 住所 ── */}
      <div className="footer__top">
        <div className="footer__logo-wrap">
          {imgUrl ? (
            <img src={imgUrl} alt={venue.name} className="footer__logo-img" />
          ) : (
            <div className="footer__logo-text">
              <span>Bridge</span>
              <span>DJ BAR</span>
              <span>SHINJUKU</span>
            </div>
          )}
        </div>

        <address className="footer__address">
          〒160-0022 東京都新宿区新宿2丁目19-9 角ビル B1<br />
          Kado bldg.BF, 2-19-9, Shinjuku, Shinjuku-ku, Tokyo 160-0022 Japan<br />
          Information: DJ BAR Bridge Shinjuku 03-6384-1053
        </address>
      </div>

      {/* ── 系列店 ── */}
      <div className="footer__affiliates">
        {AFFILIATE_LINKS.map(({ label, href }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        ))}
      </div>

      {/* ── コピーライト ── */}
      <p className="footer__copyright">© {year} DJ BAR Bridge</p>
    </footer>
  )
}
