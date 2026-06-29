import { getVenueInfo } from '@/lib/queries'
import { PortableText } from '@portabletext/react'

export const revalidate = 3600

export default async function AccessPage() {
  const venue = await getVenueInfo()

  return (
    <section className="access-page">
      <h1 className="page-title">Access</h1>

      {venue?.googleMapsEmbed && (
        <iframe
          className="access-page__map"
          src={venue.googleMapsEmbed}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}

      {venue?.address && (
        <div className="access-page__address">
          {venue.address.split('\n').map((line: string, i: number) => (
            <span key={i}>{line}<br /></span>
          ))}
        </div>
      )}
    </section>
  )
}
