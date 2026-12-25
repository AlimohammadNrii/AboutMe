/**
 * In Base44 preview mode the dev server is reached through a proxy on a
 * different hostname, so Next.js needs that origin in allowedDevOrigins.
 * The override only applies when BASE44_PREVIEW_MODE is exactly "1".
 */
const allowedDevOrigins = [];
if (process.env.BASE44_PREVIEW_MODE === '1') {
  if (process.env.BASE44_PUBLIC_HOST_SUFFIX) {
    allowedDevOrigins.push(`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`);
  }
  if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
    allowedDevOrigins.push(`*.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
