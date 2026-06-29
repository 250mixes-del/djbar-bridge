'use client'

import { useState, useCallback, useEffect } from 'react'
import { client, urlFor } from '@/lib/sanity'
import { PortableText } from '@portabletext/react'

type ArtistBasic = {
  _id: string
  name: string
  slug: { current: string }
}

type ArtistFull = ArtistBasic & {
  photo?: any
  bio?: any
  socialLinks?: Record<string, string>
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const SOCIAL_LABELS: Record<string, string> = {
  twitter:    'Twitter',
  instagram:  'Instagram',
  soundcloud: 'SoundCloud',
  mixcloud:   'Mixcloud',
  facebook:   'Facebook',
  youtube:    'YouTube',
  website:    'HP',
  url:        'HP',
}

async function fetchArtistDetail(slug: string): Promise<ArtistFull | null> {
  return client.fetch(
    `*[_type == "artist" && slug.current == $slug][0] {
      _id, name, slug, photo, bio, socialLinks
    }`,
    { slug }
  )
}

export default function ArtistListClient({ artists }: { artists: ArtistBasic[] }) {
  const [selectedIdx, setSelectedIdx] = useState<number>(-1)
  const [detail, setDetail]           = useState<ArtistFull | null>(null)
  const [loading, setLoading]         = useState(false)

  // グループ化
  const grouped: Record<string, ArtistBasic[]> = {}
  artists.forEach((a) => {
    const first = a.name[0]?.toUpperCase() || '#'
    const key = /[A-Z]/.test(first) ? first : /[0-9]/.test(first) ? '0-9' : 'Other'
    ;(grouped[key] ??= []).push(a)
  })

  const sections = [
    ...LETTERS.filter(l => grouped[l]?.length > 0),
    ...(grouped['0-9'] ? ['0-9'] : []),
    ...(grouped['Other'] ? ['Other'] : []),
  ]

  const openArtist = useCallback(async (idx: number) => {
    if (idx < 0 || idx >= artists.length) return
    setSelectedIdx(idx)
    setDetail(null)
    setLoading(true)
    try {
      const d = await fetchArtistDetail(artists[idx].slug.current)
      setDetail(d)
    } finally {
      setLoading(false)
    }
  }, [artists])

  const closeModal = useCallback(() => {
    setSelectedIdx(-1)
    setDetail(null)
  }, [])

  // ESCキーで閉じる
  useEffect(() => {
    if (selectedIdx < 0) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedIdx, closeModal])

  // モーダル表示中はスクロールロック
  useEffect(() => {
    document.body.style.overflow = selectedIdx >= 0 ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [selectedIdx])

  const isOpen = selectedIdx >= 0

  return (
    <div style={{ marginTop: '58px' }}>
      <h1 className="artist-index__title">Artist</h1>

      {/* ── アルファベットナビ ── */}
      <nav className="artist-alpha-nav">
        {sections.map(letter => (
          <a key={letter} href={`#letter-${letter}`} className="artist-alpha-nav__item">
            {letter}
          </a>
        ))}
        <span className="artist-alpha-nav__count">{artists.length} Artists</span>
      </nav>

      {/* ── セクション一覧 ── */}
      <div className="artist-sections">
        {sections.map(letter => (
          <div key={letter} id={`letter-${letter}`} className="artist-section">
            <h2 className="artist-section__letter">{letter}</h2>
            <div className="artist-name-grid">
              {grouped[letter].map(artist => {
                const idx = artists.findIndex(a => a._id === artist._id)
                return (
                  <button
                    key={artist._id}
                    className="artist-name-btn"
                    onClick={() => openArtist(idx)}
                  >
                    {artist.name}
                  </button>
                )
              })}
            </div>
            <div className="artist-section__divider" />
          </div>
        ))}
      </div>

      {/* ── モーダル ── */}
      {isOpen && (
        <div className="artist-modal-overlay" onClick={closeModal}>
          <div className="artist-modal" onClick={e => e.stopPropagation()}>
            <button className="artist-modal__close" onClick={closeModal}>✕</button>

            {/* 写真 */}
            <div className="artist-modal__photo-wrap">
              {detail?.photo ? (
                <img
                  className="artist-modal__photo"
                  src={urlFor(detail.photo).width(400).height(400).url()}
                  alt={detail.name}
                />
              ) : (
                <div className="artist-modal__photo--empty">
                  {loading ? '' : (detail?.name?.[0] ?? artists[selectedIdx]?.name?.[0] ?? '?')}
                </div>
              )}
            </div>

            {/* 情報 */}
            <div className="artist-modal__info">
              <h2 className="artist-modal__name">
                {detail?.name ?? artists[selectedIdx]?.name}
              </h2>

              {/* Prev / Next */}
              <div className="artist-modal__nav-row">
                <button
                  className="artist-modal__nav-btn"
                  onClick={() => openArtist(selectedIdx - 1)}
                  disabled={selectedIdx <= 0}
                >
                  ← PREV
                </button>
                <button
                  className="artist-modal__nav-btn"
                  onClick={() => openArtist(selectedIdx + 1)}
                  disabled={selectedIdx >= artists.length - 1}
                >
                  NEXT →
                </button>
              </div>

              {loading && <p className="artist-modal__loading">Loading...</p>}

              {/* Bio */}
              {detail?.bio && (
                <div className="artist-modal__bio">
                  <PortableText value={detail.bio} />
                </div>
              )}

              {/* SNS / ウェブサイト */}
              {detail?.socialLinks && (
                <div className="artist-modal__social">
                  {Object.entries(detail.socialLinks)
                    .filter(([, v]) => v)
                    .map(([key, url]) => (
                      <p key={key}>
                        <span className="artist-modal__social-label">
                          {SOCIAL_LABELS[key.toLowerCase()] ?? key} :{' '}
                        </span>
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          {url}
                        </a>
                      </p>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
