/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  output: 'export', // Changed from 'standalone' to 'export' for static site generation
  images: {
    domains: ['firebasestorage.googleapis.com'], // Allow images from Firebase Storage
    unoptimized: true, // Required for static export
  },
}

module.exports = nextConfig
