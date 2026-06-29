'use client'

import { useState } from 'react'
import Link from 'next/link'

type Venue = {
  name: string
  logo?: any
  socialLinks?: { twitter?: string; facebook?: string; instagram?: string }
  navLinks?: { label: string; url: string }[]
}

function logoUrl(logo: any): string | null {
  if (!logo?.asset) return null
  const ref: string = logo.asset._ref || ''
  const [, id, dim, ext] = ref.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/) || []
  if (!id) return null
  return `https://cdn.sanity.io/images/ww3cl57h/production/${id}-${dim}.${ext}`
}

export default function Header({ venue }: { venue: Venue }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const navItems = [
    { label: 'Top',      href: '/' },
    { label: 'Schedule', href: '/schedule' },
    { label: 'News',     href: '/news' },
    { label: 'Access',   href: '/access' },
    { label: 'Rental',   href: '/rental' },
    { label: 'Artist',   href: '/artist' },
    { label: 'Recruit',  href: '/recruit' },
    ...(venue?.navLinks || []).map((l) => ({ label: l.label, href: l.url })),
  ]

  const imgUrl = venue?.logo ? logoUrl(venue.logo) : null

  return (
    <header className="header">
      <div className="header__inner">
        <Link href="/" className="header__logo">
          {imgUrl ? (
            <img src={imgUrl} alt={venue.name} className="header__logo-img" />
          ) : (
            <span className="header__logo-text">{venue?.name || 'DJ BAR Bridge'}</span>
          )}
        </Link>

        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header__right">
          {venue?.socialLinks && (
            <div className="header__social">
              {venue.socialLinks.twitter && (
                <a href={venue.socialLinks.twitter} target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
              )}
              {venue.socialLinks.facebook && (
                <a href={venue.socialLinks.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
              )}
              {venue.socialLinks.instagram && (
                <a href={venue.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                    <circle cx="12" cy="12" r="4"/>
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                  </svg>
                </a>
              )}
            </div>
          )}

          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="メニュー">
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
