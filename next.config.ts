import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'd3gdr9n5lqb5z7.cloudfront.net', pathname: '/fotos/**' },
      { protocol: 'https', hostname: 'swiftbr.vtexassets.com', pathname: '/arquivos/**' },
    ],
  },
  experimental: {
    staleTimes: { dynamic: 30 },
    serverActions: { bodySizeLimit: '5mb' },
  },
}

export default nextConfig
