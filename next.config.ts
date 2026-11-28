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
      // The gallery used to live at /our-work. Keep every old URL working.
      { source: '/our-work', destination: '/gallery', permanent: true },
      { source: '/our-work/:path*', destination: '/gallery/:path*', permanent: true },
      // Preview redirects must not be cached as a permanent draft URL.
      { source: '/preview/our-work', destination: '/preview/gallery', permanent: false },
      { source: '/preview/our-work/:path*', destination: '/preview/gallery/:path*', permanent: false },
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
