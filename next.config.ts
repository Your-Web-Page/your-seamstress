import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // @your-web-page/yourweb-core is a compiled ESM package. It is transpiled here so its late
  // `@payload-config` lookup resolves through the site's alias while the core
  // CMS helpers initialize Payload. The site keeps only config, admin components
  // and route bindings.
  transpilePackages: ['@your-web-page/yourweb-core'],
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
    ];
  },
  async headers() {
    const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return [
      // The deploy workflow bakes the built commit in and then checks that
      // production serves it, so a triggered deploy is a verified one.
      {
        source: '/:path*',
        headers: [{ key: 'x-app-commit', value: process.env.APP_COMMIT_SHA ?? 'dev' }],
      },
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
