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
      {
        source: '/blogs/transform-your-learning-journey-with-saraswati-tutorial-in-the-digital-age',
        destination: '/blogs/transform-your-learning-journey-with-bangalore-tuition-hub-in-the-digital-age',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
