import { getVenueInfo } from '@/lib/queries'
import { PortableText } from '@portabletext/react'

export const revalidate = 3600

export default async function RecruitPage() {
  const venue = await getVenueInfo()

  return (
    <section className="access-page">
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '24px' }}>
        Recruit
      </h1>
      {venue?.recruitInfo ? (
        <PortableText value={venue.recruitInfo} />
      ) : (
        <p style={{ color: 'var(--text-muted)' }}>採用情報は準備中です。</p>
      )}
    </section>
  )
}
