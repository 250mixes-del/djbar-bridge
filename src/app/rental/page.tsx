import { getVenueInfo } from '@/lib/queries'
import { PortableText } from '@portabletext/react'

export const revalidate = 3600

export default async function RentalPage() {
  const venue = await getVenueInfo()

  return (
    <section className="access-page">
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '24px' }}>
        Rental
      </h1>
      {venue?.rentalInfo ? (
        <PortableText value={venue.rentalInfo} />
      ) : (
        <p style={{ color: 'var(--text-muted)' }}>レンタル情報は準備中です。</p>
      )}
    </section>
  )
}
