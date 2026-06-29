import type { Metadata } from 'next'
import { getVenueInfo } from '@/lib/queries'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import '@/styles/globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const venue = await getVenueInfo()
  return {
    title: { default: venue?.name || 'DJ BAR Bridge', template: `%s | ${venue?.name}` },
    description: venue?.description || '',
    openGraph: {
      siteName: venue?.name,
      locale: 'ja_JP',
      type: 'website',
    },
    twitter: { card: 'summary' },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const venue = await getVenueInfo()

  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&family=Noto+Sans+JP:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Header venue={venue} />
        <main>{children}</main>
        <Footer venue={venue} />
      </body>
    </html>
  )
}
