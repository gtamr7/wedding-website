import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Short links for texts to guests. /travel lands on its section of the home
  // page; ScrollToHash does the scrolling once the password gate opens.
  // /hotel goes straight to the Hilton group booking page (same link as
  // HOTEL.bookingUrl in lib/wedding.ts). It is a server redirect, so it runs
  // before the page loads and never shows the site password gate.
  async redirects() {
    return [
      { source: '/travel', destination: '/#travel', permanent: false },
      {
        source: '/hotel',
        destination: 'https://www.hilton.com/en/attend-my-event/miambhf-ngw-4b848644-5b66-453d-a964-80339ce44a97/',
        permanent: false,
      },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
}

export default nextConfig
