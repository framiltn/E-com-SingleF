/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'e-com-backend-b18j.onrender.com', 'rukminim2.flixcart.com', 'static-assets-web.flixcart.com'],
  },
  // Performance & Security Best Practices
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          }
        ]
      }
    ];
  },
}

module.exports = nextConfig
