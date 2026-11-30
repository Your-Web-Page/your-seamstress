import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // @abdulmalik813/yourweb-core is a compiled ESM package. It is transpiled here so its late
  // `@payload-config` lookup resolves through the site's alias while the core
  // CMS helpers initialize Payload. The site keeps only config, admin components
  // and route bindings.
  transpilePackages: ['@abdulmalik813/yourweb-core'],
  reactStrictMode: true,
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  typescript: {
    ignoreBuildErrors: false,
  },
  async rewrites() {
    // Section and news sitemaps are named after the slugs configured in
    // Settings, so /threads-sitemap.xml maps to the shared route handler. Keep
    // these as rewrites: the optional catch-all (frontend)/[[...slug]] owns
    // arbitrary public URLs, so sibling root routes for these filenames would
    // conflict with it.
    return [
      {
        source: '/:section([a-z0-9-]+)-news-sitemap.xml',
        destination: '/sitemaps/:section/news',
      },
      {
        source: '/:section([a-z0-9-]+)-sitemap.xml',
        destination: '/sitemaps/:section',
      },
      // Keep the old custom API URLs working for existing OAuth redirect URIs
      // and open tabs. Payload's own `/api/*` routes are untouched.
      { source: '/api/search', destination: '/api/core/search' },
      { source: '/api/admin/:path*', destination: '/api/core/admin/:path*' },
      { source: '/api/draft/:path*', destination: '/api/core/draft/:path*' },
      { source: '/api/posts/publish', destination: '/api/core/posts/publish' },
      { source: '/api/posts/send', destination: '/api/core/posts/send' },
      { source: '/api/posts/subscribe', destination: '/api/core/posts/subscribe' },
      { source: '/api/posts/unsubscribe', destination: '/api/core/posts/unsubscribe' },
      { source: '/api/revalidate-all', destination: '/api/core/revalidate-all' },
      { source: '/api/socials/:path*', destination: '/api/core/socials/:path*' },
    ];
  },
  async headers() {
    const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return [
      { source: '/brand/:path*', headers: immutable },
      { source: '/icons/:path*', headers: immutable },
      { source: '/og-default.jpg', headers: immutable },
      {
        source: '/site.webmanifest',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }],
      },
    ];
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'yourseamstress.ca',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
