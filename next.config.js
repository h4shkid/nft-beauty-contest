/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['cdn.placeholder.com'], // Add your NFT image domains here
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig