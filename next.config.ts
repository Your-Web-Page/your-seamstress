import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  typescript: {
    ignoreBuildErrors: false,
  },
  async redirects() {
    return [
      {
        source: '/services/custom-sew-in',
        destination: '/services/custom-sewing',
        permanent: true,
      },
      {
        source: '/newsletters',
        destination: '/threads',
        permanent: true,
      },
      {
        source: '/newsletters/:slug',
        destination: '/threads/:slug',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/newsletter/send',
        destination: '/api/threads/send',
      },
      {
        source: '/api/newsletter/subscribe',
        destination: '/api/threads/subscribe',
      },
      {
        source: '/api/newsletter/unsubscribe',
        destination: '/api/threads/unsubscribe',
      },
    ];
  },
  async headers() {
    const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return [
      { source: '/brand/:path*', headers: immutable },
      { source: '/og-default.jpg', headers: immutable },
      { source: '/icon.png', headers: immutable },
      { source: '/apple-icon.png', headers: immutable },
      { source: '/favicon.ico', headers: immutable },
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
