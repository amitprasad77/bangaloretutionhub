/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // Use fewer build workers so the build also works on low-memory machines.
  experimental: {
    cpus: 1,
  },
  async redirects() {
    return [
      { source: '/parent/login', destination: '/parent-enquiry', permanent: false },
      { source: '/parent-dashboard', destination: '/parent-faqs', permanent: false },
    ]
  },
}

module.exports = nextConfig
