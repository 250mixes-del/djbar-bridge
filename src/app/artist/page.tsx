import { getAllArtists } from '@/lib/queries'
import ArtistListClient from '@/components/ArtistListClient'

export const revalidate = 300

export default async function ArtistPage() {
  const artists = await getAllArtists()
  return <ArtistListClient artists={artists} />
}
