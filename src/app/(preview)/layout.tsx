/**
 * Draft preview shell.
 *
 * Preview has its own root layout so its header, footer, navigation and
 * settings read drafts without making every public page dynamic. The public
 * `(frontend)` layout remains published-only and static.
 */
import type { Metadata, Viewport } from 'next';
import { draftMode } from 'next/headers';
import { Alex_Brush, Archivo, JetBrains_Mono } from 'next/font/google';
import { ScrollReset } from '@/components/layout/ScrollReset';
import { SiteFooter } from '@/components/site-footer/SiteFooter';
import { SiteHeader } from '@/components/site-header/SiteHeader';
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
import { getPreviewUser } from '@your-web-page/yourweb-core/lib/preview/preview-auth';
import '@/app/(frontend)/globals.css';

// The preview shell reads draft globals and the preview session on every
// request; it must never be prerendered into the public build.
export const dynamic = 'force-dynamic';
export const revalidate = 0;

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
  // Same as the public layout: `block` keeps the metrics fallback off the
  // screen while the script face loads, so the wordmark cannot switch on
  // refresh. The preload makes that blocked paint a frame, not a wait.
  display: 'block',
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
  const [user, { isEnabled: draftModeEnabled }] = await Promise.all([
    getPreviewUser(),
    draftMode(),
  ]);
  const draft = Boolean(user) && draftModeEnabled;
  const settings = await getCmsSettings(draft);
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
  // Read the preview session before any draft global: `overrideAccess` must
  // never run for a request whose preview cookie outlived its admin session.
  const [user, { isEnabled: draftModeEnabled }] = await Promise.all([
    getPreviewUser(),
    draftMode(),
  ]);
  const draft = Boolean(user) && draftModeEnabled;
  const [settings, navigation, footer, services, macros] = await Promise.all([
    getCmsSettings(draft),
    getCmsNavigation(draft),
    getCmsFooter(draft),
    getCmsServices(draft),
    getCmsMacros(),
  ]);

  const routes = contentRoutesWithDefaults(settings);
  // Same `logo-name` macro as the public layout; BrandLogo carries the fallback.
  const logoName = macros['logo-name']?.value ?? '';
  // Same as the public layout: the trade-name statement is not published, so
  // the structured-data builder gets a blank value and omits it.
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
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <SiteBackground />
          <JsonLd nodes={structuredData} />
          <AdminBarGate />
          <PreviewDraftGuard />
          <SiteHeader settings={settings} items={navItems} ctaLink={ctaLink} logoName={logoName} />
          <main id="main" tabIndex={-1} className="relative z-10 w-full max-w-full overflow-x-clip outline-none">
            <ScrollReset />{children}
          </main>
          <SiteFooter settings={settings} footer={footer} routes={routes} logoName={logoName} />
        </ThemeProvider>
      </body>
    </html>
  );
}
