import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { ScrollReset } from '@/components/ScrollReset';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { ThemeProvider } from '@/components/ThemeProvider';
import { SiteBackground } from '@/components/SiteBackground';
import { getCmsFooter, getCmsNavigation, getCmsServices, getCmsSettings } from '@/lib/cms';
import { buildCanonicalUrl, DEFAULT_OG_IMAGE_PATH, getBaseUrl, resolveOgImageUrl } from '@/lib/seo';
import { organizationNode, websiteNode } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';
import { AdminBarGate } from '@/components/AdminBarGate';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-archivo',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
  // Mono is used for small labels, not the largest hero text. Keeping it out
  // of the preload set leaves bandwidth for the Archivo font that paints LCP.
  preload: false,
});

export const viewport: Viewport = {
  themeColor: '#f5f3ed',
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCmsSettings();
  const brand = settings?.brand || '';
  const description = settings?.meta?.description || '';
  const title = settings?.meta?.title || brand;
  const image = resolveOgImageUrl(settings?.meta?.image) ?? buildCanonicalUrl(DEFAULT_OG_IMAGE_PATH);
  return {
    metadataBase: new URL(getBaseUrl()),
    applicationName: brand,
    category: 'technology',
    title: {
      default: title,
      template: brand ? `%s | ${brand}` : '%s',
    },
    keywords: [
      'web design Charlottetown',
      'web development Prince Edward Island',
      'website design PEI',
      'ecommerce development Canada',
      'custom software Charlottetown',
      'SaaS development Canada',
      'website care and support PEI',
    ],
    authors: brand ? [{ name: brand, url: buildCanonicalUrl('/') }] : undefined,
    creator: brand || undefined,
    publisher: brand || undefined,
    referrer: 'origin-when-cross-origin',
    alternates: {
      canonical: buildCanonicalUrl('/'),
      types: {
        'application/rss+xml': buildCanonicalUrl('/feed.xml'),
      },
    },
    icons: {
      apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
      other: [{ rel: 'mask-icon', url: '/brand/safari-pinned-tab.svg', color: '#f97316' }],
    },
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'en_CA',
      siteName: brand,
      url: buildCanonicalUrl('/'),
      ...(image ? { images: [{ url: image, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, navigation, footer, services] = await Promise.all([
    getCmsSettings(),
    getCmsNavigation(),
    getCmsFooter(),
    getCmsServices(),
  ]);

  const structuredData = [organizationNode(settings, { services }), websiteNode(settings)];

  return (
    <html lang="en-CA" className={`${archivo.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen font-sans text-foreground" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <SiteBackground />
          <JsonLd nodes={structuredData} />
          <AdminBarGate />
          <SiteHeader settings={settings} navigation={navigation} />
          <main id="main" tabIndex={-1} className="relative z-10 w-full max-w-full overflow-x-clip outline-none">
            <ScrollReset />{children}
          </main>
          <SiteFooter settings={settings} footer={footer} />
        </ThemeProvider>
      </body>
    </html>
  );
}
