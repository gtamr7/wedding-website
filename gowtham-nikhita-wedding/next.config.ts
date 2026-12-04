import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Short links for texts to guests. Each lands on its section of the home
  // page; ScrollToHash does the scrolling once the password gate opens.
  async redirects() {
    return [
      { source: '/travel', destination: '/#travel', permanent: false },
      { source: '/hotel', destination: '/#travel', permanent: false },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
}

export default nextConfig
