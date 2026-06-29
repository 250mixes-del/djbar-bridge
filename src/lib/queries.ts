import { client, SITE_ID } from './sanity'

// ── イベント ─────────────────────────────────────
// 直近のイベント（TOP用）
export async function getUpcomingEvents(limit = 10) {
  return client.fetch(
    `*[_type == "event" && venue->siteId == $siteId && date >= $today] | order(date asc) [0...$limit] {
      _id, date, title, subtitle, slug, isClosed, openTime, doorPrice, genre,
      eyecatchImage, bannerImage,
      lineup[]{ "name": artist->name, note }
    }`,
    { siteId: SITE_ID, today: new Date().toISOString().split('T')[0], limit }
  )
}

// 月別イベント（Schedule用）
export async function getEventsByMonth(year: number, month: number) {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endMonth = month === 12 ? 1 : month + 1
  const endYear = month === 12 ? year + 1 : year
  const endDate = `${endYear}-${String(endMonth).padStart(2, '0')}-01`

  return client.fetch(
    `*[_type == "event" && venue->siteId == $siteId && date >= $startDate && date < $endDate] | order(date asc) {
      _id, date, title, subtitle, slug, isClosed, openTime, doorPrice, genre,
      eyecatchImage, lineup[]{ "name": artist->name, note },
    }`,
    { siteId: SITE_ID, startDate, endDate }
  )
}

// イベント詳細
export async function getEventBySlug(slug: string) {
  return client.fetch(
    `*[_type == "event" && slug.current == $slug && venue->siteId == $siteId][0] {
      _id, date, title, subtitle, slug, isClosed, openTime, doorPrice, genre,
      bannerImage, eyecatchImage, description,
      lineup[]{ "name": artist->name, "artistSlug": artist->slug.current, "photo": artist->photo, note },
      "prev": *[_type == "event" && venue->siteId == $siteId && date < ^.date] | order(date desc) [0] { title, slug },
      "next": *[_type == "event" && venue->siteId == $siteId && date > ^.date] | order(date asc) [0] { title, slug },
      "related": *[_type == "event" && venue->siteId == $siteId && slug.current != $slug] | order(date desc) [0...8] {
        _id, title, subtitle, slug, date, eyecatchImage, bannerImage,
        lineup[]{ "name": artist->name }
      }
    }`,
    { slug, siteId: SITE_ID }
  )
}

// ── アーティスト ─────────────────────────────────
export async function getAllArtists() {
  return client.fetch(
    `*[_type == "artist" && $siteId in venues[]->siteId] | order(name asc) {
      _id, name, slug, photo
    }`,
    { siteId: SITE_ID }
  )
}

export async function getArtistsByLetter(letter: string) {
  return client.fetch(
    `*[_type == "artist" && $siteId in venues[]->siteId && upper(name[0]) == $letter] | order(name asc) {
      _id, name, slug, photo
    }`,
    { siteId: SITE_ID, letter: letter.toUpperCase() }
  )
}

export async function getArtistBySlug(slug: string) {
  return client.fetch(
    `*[_type == "artist" && slug.current == $slug][0] {
      _id, name, slug, photo, bio, socialLinks,
      "events": *[_type == "event" && references(^._id) && venue->siteId == $siteId] | order(date desc) {
        _id, date, title, subtitle, slug, isClosed, eyecatchImage, openTime
      }
    }`,
    { slug, siteId: SITE_ID }
  )
}

// ── ニュース ─────────────────────────────────────
export async function getLatestNews(limit = 5) {
  return client.fetch(
    `*[_type == "news" && venue->siteId == $siteId] | order(publishedAt desc) [0...$limit] {
      _id, title, slug, publishedAt, mainImage,
      "excerpt": pt::text(body)
    }`,
    { siteId: SITE_ID, limit }
  )
}

export async function getNewsBySlug(slug: string) {
  return client.fetch(
    `*[_type == "news" && slug.current == $slug && venue->siteId == $siteId][0] {
      _id, title, slug, publishedAt, mainImage, body
    }`,
    { slug, siteId: SITE_ID }
  )
}

// ── 店舗情報 ─────────────────────────────────────
export async function getVenueInfo() {
  return client.fetch(
    `*[_type == "venue" && siteId == $siteId][0] {
      _id, name, siteId, domain, logo, ogImage, description,
      address, googleMapsEmbed, socialLinks, rentalInfo, recruitInfo, navLinks
    }`,
    { siteId: SITE_ID }
  )
}
