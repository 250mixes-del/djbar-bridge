import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      { protocol: 'https', hostname: 'djbar-bridge.com' },
      { protocol: 'https', hostname: 'entershibuya.com' },
      { protocol: 'https', hostname: 'djbar.wrep.jp' },
    ],
  },
}

export default nextConfig
