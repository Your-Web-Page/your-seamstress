/** Module for llms (lib/seo/llms.ts). */
import {
  getCmsPosts,
  getCmsPages,
  getCmsProjects,
  getCmsSectionPage,
  getCmsServices,
  getCmsSettings,
} from '@/lib/cms';
import {
  contentRoutes,
  newsSitemapPath,
  pageSectionKey,
  publicPagePath,
  sectionPath,
  sectionSitemapPath,
} from '@/lib/routing/content-routes';
import { normalizeEmailAddress } from '@/lib/site/contact';
import { getBaseUrl } from '@/lib/seo/seo';

const clean = (value: unknown): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

const oneLine = (value: unknown, max = 220): string => {
  const text = clean(value);
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

const label = (value: unknown): string => oneLine(value).replace(/[[\]]/g, '');

/**
 * entry.
 * @param title - The title parameter.
 * @param path - The path parameter.
 * @param note - The note parameter.
 */
function entry(title: string, path: string, note?: string): string {
  const suffix = note ? `: ${note}` : '';
  return `- [${label(title)}](${path})${suffix}`;
}

/**
 * Builds the /llms.txt body: a compact, plain-text map of the site for AI
 * assistants, generated from the same CMS data as the sitemap.
 */
export async function buildLlmsTxt(): Promise<string> {
  const base = getBaseUrl();
  const [settings, pages, services, projects, posts, sectionPages] = await Promise.all([
    getCmsSettings(),
    getCmsPages(),
    getCmsServices(),
    getCmsProjects(),
    getCmsPosts(),
    Promise.all(
      (['projects', 'posts', 'services'] as const).map((section) =>
        getCmsSectionPage(section),
      ),
    ),
  ]);

  const routes = contentRoutes(settings);
  const brand = clean(settings?.seoName) || clean(settings?.brand);
  const description = clean(settings?.meta?.description);
  const city = clean(settings?.location?.city);
  const province = clean(settings?.location?.province);
  const country = clean(settings?.location?.country);
  const locationSummary = oneLine(settings?.location?.summary, 320);
  const email = normalizeEmailAddress(settings?.email);
  const phone = clean(settings?.phone);

  const place = [city, province, country].filter(Boolean).join(', ');
  const contact = [email, phone].filter(Boolean).join(' · ');

  const lines: string[] = [`# ${brand}`, ''];

  if (description) lines.push(`> ${description}`, '');

  if (locationSummary) lines.push(locationSummary, '');

  if (place || contact) {
    lines.push(
      [place ? `Based in ${place}.` : '', contact ? `Contact: ${contact}.` : '']
        .filter(Boolean)
        .join(' '),
      '',
    );
  }

  if (services.length) {
    lines.push(`## ${routes.services.label}`, '');
    for (const service of services) {
      lines.push(entry(service.title, `${base}${sectionPath('services', routes, service.slug)}`, oneLine(service.short)));
    }
    lines.push('');
  }

  if (projects.length) {
    lines.push(`## ${routes.projects.label}`, '');
    for (const project of projects) {
      const note = [project.type, oneLine(project.summary)].filter(Boolean).join(': ');
      lines.push(entry(project.title, `${base}${sectionPath('projects', routes, project.slug)}`, note));
    }
    lines.push('');
  }

  const latest = routes.posts.enabled === false ? [] : [...posts].slice(0, 20);
  if (latest.length) {
    lines.push(`## Latest from ${routes.posts.label}`, '');
    for (const item of latest) {
      const date = new Date(item.isoDate);
      const when = Number.isNaN(date.getTime())
        ? ''
        : date.toLocaleDateString('en-CA', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
          });
      const note = [item.category, when, oneLine(item.excerpt)].filter(Boolean).join(' / ');
      lines.push(entry(item.title, `${base}${sectionPath('posts', routes, item.slug)}`, note));
    }
    lines.push('');
  }

  const sectionLinks = (['projects', 'posts', 'services'] as const).flatMap(
    (section, index) =>
      routes[section].enabled === false
        ? []
        : [
            {
              note: oneLine((sectionPages[index] as any)?.meta?.description),
              path: sectionPath(section, routes),
              title: routes[section].label,
            },
          ],
  );

  const listed = (pages as any[])
    .filter((page) => typeof page?.slug === 'string' && page.slug !== 'home')
    // Section landing pages are globals now; ignore any legacy page document.
    .filter((page) => !pageSectionKey(page.slug))
    .map((page) => ({
      note: oneLine(page.meta?.description),
      path: publicPagePath(page.slug, routes),
      title: clean(page.title) || page.slug,
    }))
    .concat(sectionLinks as any);

  if (listed.length) {
    lines.push('## Pages', '');
    for (const page of listed) {
      lines.push(entry(page.title, `${base}${page.path}`, page.note));
    }
    lines.push('');
  }

  lines.push('## Machine-readable', '');
  lines.push(entry('Sitemap', `${base}/sitemap.xml`, 'every indexable URL'));
  for (const section of ['services', 'projects', 'posts'] as const) {
    if (routes[section].enabled === false) continue;
    lines.push(
      entry(
        `${routes[section].label} sitemap`,
        `${base}${sectionSitemapPath(section, routes)}`,
        `all ${routes[section].label.toLowerCase()} URLs`,
      ),
    );
  }
  if (routes.posts.enabled !== false) {
    lines.push(
      entry(
        'News sitemap',
        `${base}${newsSitemapPath(routes)}`,
        `${routes.posts.label.toLowerCase()} from the last 48 hours`,
      ),
      entry('RSS feed', `${base}/feed.xml`, `latest from ${routes.posts.label}`),
    );
  }
  lines.push('');

  return `${lines.join('\n').trim()}\n`;
}
