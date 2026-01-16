/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '15mb', // Set to 15MB to accommodate 10MB images plus form data
    },
  },
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
}

export default nextConfig
