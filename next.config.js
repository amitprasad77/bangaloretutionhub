/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // Use fewer build workers so the build also works on low-memory machines.
  experimental: {
    cpus: 1,
  },
}

module.exports = nextConfig
