/** Module for layout (app/(frontend)/layout.tsx). */
import type { Metadata, Viewport } from 'next';
import { Alex_Brush, Archivo, JetBrains_Mono } from 'next/font/google';
import { ScrollReset } from '@/components/layout/ScrollReset';
import { SiteFooter } from '@/components/site-footer/SiteFooter';
import { SiteHeader } from '@/components/site-header/SiteHeader';
import { SiteAnnouncement } from '@/components/announcement/SiteAnnouncement';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { SiteBackground } from '@/components/layout/SiteBackground';
import {
  getCmsFooter,
  getCmsMacros,
  getCmsNavigation,
  getCmsServices,
  getCmsSettings,
} from '@your-web-page/yourweb-core/lib/cms';
import { contentRoutesWithDefaults, disabledSectionForPath } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { resolveLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { buildCanonicalUrl, DEFAULT_OG_IMAGE_PATH, getBaseUrl, resolveOgImageUrl } from '@your-web-page/yourweb-core/lib/seo/seo';
import { organizationNode, websiteNode } from '@your-web-page/yourweb-core/lib/schema';
import { JsonLd } from '@/components/content/JsonLd';
import { buildNavItems } from '@/components/site-header/nav';
import { AdminBarGate } from '@/components/preview/AdminBarGate';
import { PreviewDraftGuard } from '@/components/preview/PreviewDraftGuard';
import { PREVIEW_DRAFT_GUARD } from '@/components/preview/preview-draft';
import '@/app/(frontend)/globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-archivo',
  display: 'swap',
});

// The wordmark's script face, also used for the home-page hero and email logo.
const alexBrush = Alex_Brush({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-alex-brush',
  // The wordmark sits above the fold on every page. `swap` paints the metrics
  // fallback first and then replaces it, which is the flash on refresh; `block`
  // keeps the fallback face off the screen and draws the script face instead.
  display: 'block',
  // Preload it with the document so the blocked paint is a frame, not a wait.
  preload: true,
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

/** viewport. */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fce6ef' },
    { media: '(prefers-color-scheme: dark)', color: '#2e0d1c' },
  ],
};

/** generateMetadata. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCmsSettings();
  const brand = settings?.brand?.trim() ?? '';
  // Search and social metadata prefer the SEO name; both it and the site name
  // are full public names. The script wordmark is separate artwork.
  const seoName = settings?.seoName?.trim() || brand;
  const description = settings?.meta?.description || '';
  const title = settings?.meta?.title || seoName;
  const keywords = Array.isArray(settings?.keywords)
    ? settings.keywords.flatMap((entry: { keyword?: unknown }) => {
        const keyword = typeof entry?.keyword === 'string' ? entry.keyword.trim() : '';
        return keyword ? [keyword] : [];
      })
    : [];
  const image = resolveOgImageUrl(settings?.meta?.image) ?? buildCanonicalUrl(DEFAULT_OG_IMAGE_PATH);
  return {
    metadataBase: new URL(getBaseUrl()),
    applicationName: seoName,
    category: 'shopping',
    title: {
      default: title,
      template: seoName ? `%s | ${seoName}` : '%s',
    },
    keywords,
    authors: seoName ? [{ name: seoName, url: buildCanonicalUrl('/') }] : undefined,
    creator: seoName || undefined,
    publisher: seoName || undefined,
    referrer: 'origin-when-cross-origin',
    alternates: {
      canonical: buildCanonicalUrl('/'),
      types: contentRoutesWithDefaults(settings).posts?.enabled !== false
        ? { 'application/rss+xml': buildCanonicalUrl('/feed.xml') }
        : undefined,
    },
    manifest: '/site.webmanifest',
    icons: {
      icon: [
        { url: '/icons/favicon.ico', sizes: 'any', type: 'image/x-icon' },
        { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      shortcut: ['/icons/favicon.ico'],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'en_CA',
      siteName: seoName,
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

/** RootLayout. */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, navigation, footer, services, macros] = await Promise.all([
    getCmsSettings(),
    getCmsNavigation(),
    getCmsFooter(),
    getCmsServices(),
    getCmsMacros(),
  ]);

  const routes = contentRoutesWithDefaults(settings);
  // The wordmark has its own macro; an install that has not migrated yet
  // falls back to the seeded logo name inside BrandLogo.
  const logoName = macros['logo-name']?.value ?? '';
  // The trade-name statement is not published any more. Core still keeps the
  // required Settings field, so it is blanked for the structured-data builders,
  // which skip an empty value.
  const structuredData = [
    organizationNode({ ...settings, legal: { ...settings.legal, tradeNameStatement: '' } }, { services }),
    websiteNode(settings),
  ];
  // Core resolves internal links through its server runtime, which the browser
  // bundle does not carry. Resolve here so the client header renders the same
  // items the server does instead of filtering them all out on hydration.
  const navItems = buildNavItems(navigation, routes);
  const resolvedCta = resolveLink(navigation?.ctaLink, '', routes);
  const ctaLink = resolvedCta && !disabledSectionForPath(resolvedCta.href, routes) ? resolvedCta : null;

  return (
    <html lang="en-CA" data-scroll-behavior="smooth" className={`${archivo.variable} ${jetbrainsMono.variable} ${alexBrush.variable}`} suppressHydrationWarning>
      <body className="min-h-screen font-sans text-foreground" suppressHydrationWarning>
        {/* A preview tab that lands on a public page goes straight back to its
            preview route, before this page's scripts or data are used. */}
        <script dangerouslySetInnerHTML={{ __html: PREVIEW_DRAFT_GUARD }} />
        <PreviewDraftGuard />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <SiteBackground />
          <JsonLd nodes={structuredData} />
          <AdminBarGate />
          <SiteHeader settings={settings} items={navItems} ctaLink={ctaLink} logoName={logoName} />
          <SiteAnnouncement settings={settings} routes={routes} />
          <main id="main" tabIndex={-1} className="relative z-10 w-full max-w-full overflow-x-clip outline-none">
            <ScrollReset />{children}
          </main>
          <SiteFooter settings={settings} footer={footer} routes={routes} logoName={logoName} />
        </ThemeProvider>
      </body>
    </html>
  );
}
