import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Italiana, Jost, Pinyon_Script } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import ScrollResetOnRefresh from '@/components/ScrollResetOnRefresh'
import SmoothScroll from '@/components/SmoothScroll'
import PasswordGate from '@/components/PasswordGate'
import './globals.css'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

// Italiana ships exactly one face: weight 400, upright. Asking next/font for
// any other weight, or for an italic, is a build error rather than a silent
// fallback — so this config is the whole family, not a subset of it. The site
// used italic display headings throughout before this; they are all upright
// now, because a sheared fake italic on a face this thin looks cheap.
const italiana = Italiana({
  variable: '--font-italiana',
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
})

// Jost rather than Inter. The body text leans on font-medium (500) in ~58
// places, and Jost carries a real 500 and 600 — Lato, the other candidate,
// has neither and would have flattened every one of them to 400. Jost is not
// a variable font, so the weight list is required.
const jost = Jost({
  variable: '--font-jost',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

// Script face for the RSVP invitation only: the salutation on the envelope
// card and the guest names. It ships one weight, same caveat as Italiana.
const pinyon = Pinyon_Script({
  variable: '--font-pinyon',
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
})

// The Events cards only. Italiana's lowercase e has a steep, hairline
// crossbar, so on the ivory cards "Sangeet" read as "Sangcct". Cormorant has
// the same high-contrast, upright feel with an e that reads as an e.
const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['500', '600'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://gowthamandnikhita.com'),
  title: 'Gowtham & Nikhita · February 17–18, 2027',
  description:
    'Join us for our wedding celebration, a Tamil/Telugu Hindu celebration of love.',
  robots: 'noindex, nofollow',
  openGraph: {
    title: 'Gowtham & Nikhita · February 17–18, 2027',
    description: 'A Tamil/Telugu Hindu celebration of love.',
    type: 'website',
    // A 150KB crop of the proposal photo (gallery/IMG_0314.jpg) at the
    // standard 1200x630. The 25MB original is far past what WhatsApp and
    // Facebook will fetch, so shared links showed no picture.
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Gowtham & Nikhita' }],
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${italiana.variable} ${jost.variable} ${pinyon.variable} ${cormorant.variable}`}>
      <body className="min-h-screen bg-ivory text-charcoal font-sans antialiased">
        <ScrollResetOnRefresh />
        <SmoothScroll />
        {/* Wraps every route, so the password is asked once and remembered.
            Analytics stays outside it — it renders no UI, and keeping it here
            means a visit still registers even if someone never gets in. */}
        <PasswordGate>{children}</PasswordGate>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
