/** Module for detail page (components/pages/DetailPage.tsx). */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { CtaBand } from '@/components/content/CtaBand';
import { Grid } from '@/components/layout/Grid';
import { JsonLd } from '@/components/content/JsonLd';
import { LexicalContent } from '@/components/content/LexicalContent';
import { MediaFigure } from '@/components/content/MediaFigure';
import { PageHeader } from '@/components/layout/PageHeader';
import { PostCard } from '@/components/posts/PostCard';
import { PostLinkBlock } from '@/components/posts/PostLinkBlock';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Reveal } from '@/components/layout/Reveal';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  getCmsPostBySlug,
  getCmsPosts,
  getCmsProjectBySlug,
  getCmsProjects,
  getCmsServiceBySlug,
  getCmsServices,
  getCmsSettings,
} from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  sectionForSegment,
  sectionPath,
  type ContentRoutes,
} from '@your-web-page/yourweb-core/routing';
import { resolveLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { articleNode, breadcrumbNode, projectNode, serviceNode, webPageNode } from '@your-web-page/yourweb-core/lib/schema';
import { getPostPublishedDate } from '@your-web-page/yourweb-core/lib/seo/news-feed';
import { buildCanonicalUrl } from '@your-web-page/yourweb-core/lib/seo/seo';
import {
  blockEditingAttributes,
  fieldEditingAttributes,
  type EditableAttributes,
} from '@your-web-page/yourweb-core/visual-editor';

const SECTION_CLASS =
  'theme-band-wine relative overflow-x-clip border-b border-border py-8 md:py-10 lg:py-14';
const CONTAINER_CLASS = 'mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11';
const EYEBROW_CLASS = 'font-mono text-label font-medium uppercase leading-5 tracking-[0.14em]';
const CARD_CELL_CLASS = 'flex flex-col gap-4 p-6 md:p-8';
const BULLET_ITEM_CLASS =
  "relative pl-6 before:absolute before:left-0 before:top-[0.68em] before:size-2 before:bg-primary before:content-['']";
const PROSE_CLASS =
  "max-w-[68ch] text-base leading-[1.75] [&_h2]:mb-[0.7em] [&_h2]:mt-[2.2em] [&_h2]:text-[clamp(1.4rem,2.6vw,2rem)] [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2:first-child]:mt-0 [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.68em] [&_li]:before:size-[7px] [&_li]:before:bg-primary [&_li]:before:content-[''] [&_p]:mb-4 [&_ul]:mb-5 [&_ul]:grid [&_ul]:list-none [&_ul]:gap-2.5";

/** Mark a detail page's document as one editable preview block. */
const detailBlockAttrs = (draft: boolean, section: string, label: string): EditableAttributes =>
  draft ? blockEditingAttributes({ field: 'document', index: 0, blockType: section, label }) : {};

/** Mark one root document field on a detail page. */
const detailFieldAttrs = (draft: boolean, name: string, label?: string): EditableAttributes =>
  draft ? fieldEditingAttributes({ name, label }) : {};

/** Shared section wrapper for detail pages. */
function DetailSection({ children }: { children: ReactNode }) {
  return (
    <section className={SECTION_CLASS}>
      <div className={CONTAINER_CLASS}>{children}</div>
    </section>
  );
}

/**
 * Hero media section shared by service, project, and post detail pages. It uses
 * the full image at its own ratio, so opening a piece never crops the photo.
 */
function DetailHeroMedia({
  image,
  alt,
  attributes,
}: {
  image: unknown;
  alt: string;
  attributes?: EditableAttributes;
}) {
  if (!image) return null;
  return (
    <DetailSection>
      <div {...attributes}>
        <MediaFigure
          image={image as never}
          alt={alt}
          aspect="full"
          priority
          sizes="(min-width: 1360px) 1280px, calc(100vw - 2rem)"
        />
      </div>
    </DetailSection>
  );
}

/** Build Lexical JSX converters for rich-text post bodies, including embedded media and link blocks. */
const makePostConverters = (routes: ContentRoutes) => ({
  // Upload/media-block nodes come from LexicalContent's shared converters.
  blocks: {
    linkBlock: ({ node }: any) => {
      const fields = node.fields ?? {};
      const link = resolveLink(fields.link, '', routes);
      if (!link) return null;
      return (
        <PostLinkBlock
          label={link.label}
          href={link.href}
          style={fields.style}
          newTab={link.newTab}
        />
      );
    },
  },
});

/** Render a service, project, or post detail page for a two-segment route, or 404 if unmatched. */
export async function DetailPage({ slug, draft }: { slug: string[]; draft: boolean }) {
  if (slug.length !== 2) return notFound();

  const settings = await getCmsSettings(draft);
  const routes = contentRoutes(settings);
  const section = sectionForSegment(slug[0], routes);

  if (section === 'services') {
    const item = await getCmsServiceBySlug(slug[1], draft);
    if (!item) return notFound();

    const all = await getCmsServices(draft);
    const related = all.filter((service) => service.slug !== item.slug).slice(0, 3);
    const servicesPath = sectionPath('services', routes);
    const serviceHref = sectionPath('services', routes, item.slug);
    const serviceCrumbs = [
      { label: 'Home', href: '/' },
      { label: routes.services.label, href: servicesPath },
      { label: item.title },
    ];

    return (
      <div {...detailBlockAttrs(draft, 'services', routes.services.label)}>
        <JsonLd
          nodes={[
            webPageNode({
              path: serviceHref,
              title: item.title,
              description: item.meta?.description || item.short,
              breadcrumb: true,
              mainEntity: { '@id': `${buildCanonicalUrl(serviceHref)}#service` },
            }),
            breadcrumbNode(serviceCrumbs, serviceHref),
            serviceNode(item, serviceHref),
          ]}
        />
        <PageHeader
          label="Service"
          title={item.title}
          lead={item.intro}
          leadContent={item.introContent}
          breadcrumbs={serviceCrumbs}
          fieldAttributes={{
            title: detailFieldAttrs(draft, 'title', 'Title'),
            lead: detailFieldAttrs(draft, 'intro', 'Intro'),
          }}
        >
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/contact">Book an appointment</Link>
            </Button>
          </div>
        </PageHeader>
        <DetailHeroMedia
          image={item.image}
          alt={item.title}
          attributes={detailFieldAttrs(draft, 'image', 'Image')}
        />
        <DetailSection>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal className="h-full">
              <Card className={CARD_CELL_CLASS}>
                <span className={EYEBROW_CLASS}>Overview</span>
                <h2 className="break-words text-[clamp(1.9rem,4.4vw,3.6rem)] font-semibold leading-[1.02] tracking-tight [overflow-wrap:anywhere]">
                  How we approach {item.title.toLowerCase()}
                </h2>
              </Card>
            </Reveal>
            <Reveal className="h-full">
              <Card
                className={`${CARD_CELL_CLASS} h-full max-w-[68ch] text-base leading-[1.75]`}
                {...detailFieldAttrs(draft, 'overview', 'Overview')}
              >
                {item.overview.map((text) => (
                  <p className="whitespace-pre-line" key={text}>{text}</p>
                ))}
              </Card>
            </Reveal>
          </div>
        </DetailSection>
        {item.content ? (
          <DetailSection>
            <Reveal className={PROSE_CLASS}>
              <div {...detailFieldAttrs(draft, 'content', 'Content')}>
                <LexicalContent data={item.content} />
              </div>
            </Reveal>
          </DetailSection>
        ) : null}
        <DetailSection>
          <Grid columns={3}>
            <Reveal className="h-full">
              <Card className={CARD_CELL_CLASS}>
                <span className={EYEBROW_CLASS}>What is included</span>
                <ul {...detailFieldAttrs(draft, 'included', 'What is included')} className="list-none space-y-2.5">
                  {item.included.map((text) => (
                    <li className={`${BULLET_ITEM_CLASS} whitespace-pre-line`} key={text}>
                      {text}
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
            <Reveal className="h-full">
              <Card className={CARD_CELL_CLASS}>
                <span className={EYEBROW_CLASS}>Who it is for</span>
                <ul {...detailFieldAttrs(draft, 'forWho', 'Who it is for')} className="list-none space-y-2.5">
                  {item.forWho.map((text) => (
                    <li className={`${BULLET_ITEM_CLASS} whitespace-pre-line`} key={text}>
                      {text}
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
            <Reveal className="h-full">
              <Card className={CARD_CELL_CLASS}>
                <span className={EYEBROW_CLASS}>The process</span>
                <ol {...detailFieldAttrs(draft, 'steps', 'Process steps')} className="[counter-reset:steps] space-y-3.5">
                  {item.steps.map((step) => (
                    <li
                      className="relative [counter-increment:steps] pl-11 before:absolute before:left-0 before:top-0 before:grid before:size-[30px] before:place-items-center before:bg-primary/10 before:font-mono before:text-label before:font-bold before:text-primary-strong before:content-[counter(steps)]"
                      key={step.title}
                    >
                      <b className="block font-semibold">{step.title}</b>
                      <span className="whitespace-pre-line">{step.description}</span>
                    </li>
                  ))}
                </ol>
              </Card>
            </Reveal>
          </Grid>
        </DetailSection>
        <DetailSection>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className={EYEBROW_CLASS}>Related</span>
              <h2 className="mt-3 break-words text-[clamp(1.9rem,4.4vw,3.6rem)] font-black uppercase leading-[0.98] tracking-tight [overflow-wrap:anywhere]">
                Other services
              </h2>
            </div>
          </div>
          <Grid columns={3}>
            {related.map((service) => (
              <ServiceCard key={service.slug} service={service} hrefBase={servicesPath} />
            ))}
          </Grid>
        </DetailSection>
        <CtaBand />
      </div>
    );
  }

  if (section === 'projects') {
    const item = await getCmsProjectBySlug(slug[1], draft);
    if (!item) return notFound();

    const all = await getCmsProjects(draft);
    const more = all.filter((project) => project.slug !== item.slug).slice(0, 3);
    const projectsPath = sectionPath('projects', routes);
    const projectHref = sectionPath('projects', routes, item.slug);
    const projectCrumbs = [
      { label: 'Home', href: '/' },
      { label: routes.projects.label, href: projectsPath },
      { label: item.title },
    ];
    const details: [string, string][] = [
      ['Type', item.type],
      ['Our role', item.role],
      ['Techniques', item.tags.join(', ')],
    ];

    return (
      <div {...detailBlockAttrs(draft, 'projects', routes.projects.label)}>
        <JsonLd
          nodes={[
            webPageNode({
              path: projectHref,
              title: item.title,
              description: item.summary,
              breadcrumb: true,
              mainEntity: { '@id': `${buildCanonicalUrl(projectHref)}#project` },
            }),
            breadcrumbNode(projectCrumbs, projectHref),
            projectNode(item, projectHref),
          ]}
        />
        <PageHeader
          label={routes.projects.label}
          title={item.title}
          lead={item.summary}
          leadContent={item.summaryContent}
          breadcrumbs={projectCrumbs}
          fieldAttributes={{
            title: detailFieldAttrs(draft, 'title', 'Title'),
            lead: detailFieldAttrs(draft, 'summary', 'Summary'),
          }}
        />
        <DetailSection>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start">
            {item.image ? (
              <Reveal className="mx-auto w-full max-w-[24rem] lg:mx-0">
                <Card className={`${CARD_CELL_CLASS} overflow-hidden p-0 md:p-0`}>
                  <div {...detailFieldAttrs(draft, 'image', 'Image')}>
                    <MediaFigure
                      image={item.image}
                      alt={item.title}
                      aspect="full"
                      fitWidth
                      priority
                      sizes="(min-width: 1024px) 384px, calc(100vw - 2rem)"
                    />
                  </div>
                </Card>
                {item.video && item.video.mimeType?.startsWith('video/') ? (
                  <Card className={`${CARD_CELL_CLASS} mt-4 overflow-hidden p-0 md:p-0`}>
                    <div {...detailFieldAttrs(draft, 'video', 'Video')}>
                      <MediaFigure
                        image={item.video}
                        alt={item.title}
                        aspect="full"
                        fitWidth
                        sizes="(min-width: 1024px) 384px, calc(100vw - 2rem)"
                      />
                    </div>
                  </Card>
                ) : null}
              </Reveal>
            ) : null}
            <div className="grid gap-4">
              <Reveal>
                <Card className={CARD_CELL_CLASS}>
                  <dl className="m-0 grid gap-0">
                    {details.map(([label, value], index) => (
                      <div
                        className={`border-t border-border py-4 ${index === 0 ? 'border-t-0 pt-0' : ''}`}
                        key={label}
                      >
                        <dt className={`${EYEBROW_CLASS} mb-1 text-muted-foreground`}>{label}</dt>
                        <dd className="m-0 break-words font-semibold [overflow-wrap:anywhere]">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              </Reveal>
              <Reveal>
                <Card className={`${CARD_CELL_CLASS} max-w-[68ch] text-base leading-[1.75]`}>
                  <p {...detailFieldAttrs(draft, 'approach', 'Approach')} className="whitespace-pre-line">
                    {item.approach}
                  </p>
                </Card>
              </Reveal>
            </div>
          </div>
        </DetailSection>
        <DetailSection>
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className={EYEBROW_CLASS}>Keep looking</span>
              <h2 className="mt-2 font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium tracking-tight">
                More pieces
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href={projectsPath}>View {routes.projects.label.toLowerCase()}</Link>
            </Button>
          </Reveal>
          <Grid columns={3}>
            {more.map((project) => (
              <ProjectCard key={project.slug} project={project} hrefBase={projectsPath} />
            ))}
          </Grid>
        </DetailSection>
        <CtaBand />
      </div>
    );
  }

  if (section === 'posts') {
    const item = await getCmsPostBySlug(slug[1], draft);
    if (!item) return notFound();

    const all = await getCmsPosts(draft);
    const more = all.filter((entry) => entry.slug !== item.slug).slice(0, 3);
    const postsPath = sectionPath('posts', routes);
    const articlePath = sectionPath('posts', routes, item.slug);
    const articleCrumbs = [
      { label: 'Home', href: '/' },
      { label: routes.posts.label, href: postsPath },
      { label: item.title },
    ];

    return (
      <div {...detailBlockAttrs(draft, 'posts', routes.posts.label)}>
        <JsonLd
          nodes={[
            webPageNode({
              path: articlePath,
              title: item.title,
              description: item.excerpt,
              datePublished: getPostPublishedDate(item.isoDate)?.toISOString(),
              dateModified: item.updatedAt,
              breadcrumb: true,
              mainEntity: { '@id': `${buildCanonicalUrl(articlePath)}#article` },
            }),
            breadcrumbNode(articleCrumbs, articlePath),
            articleNode({ entry: item, settings, path: articlePath }),
          ]}
        />
        <PageHeader
          label={routes.posts.label}
          title={item.title}
          lead={item.excerpt}
          breadcrumbs={articleCrumbs}
          fieldAttributes={{
            title: detailFieldAttrs(draft, 'title', 'Title'),
            lead: detailFieldAttrs(draft, 'excerpt', 'Excerpt'),
          }}
        >
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
            <span>{item.publishDate}</span>
            <span>{item.readTime} min read</span>
            {item.tags.length ? <span>{item.tags.join(' · ')}</span> : null}
          </div>
        </PageHeader>
        <DetailHeroMedia
          image={item.image}
          alt={item.title}
          attributes={detailFieldAttrs(draft, 'image', 'Image')}
        />
        <DetailSection>
          <Reveal className={PROSE_CLASS}>
            <article {...detailFieldAttrs(draft, 'content', 'Content')}>
              {item.content ? (
                <LexicalContent data={item.content} converters={makePostConverters(routes) as any} />
              ) : null}
            </article>
          </Reveal>
        </DetailSection>
        <DetailSection>
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className={EYEBROW_CLASS}>Keep reading</span>
              <h2 className="mt-2 font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium tracking-tight">
                More from {routes.posts.label}
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href={postsPath}>All {routes.posts.label.toLowerCase()}</Link>
            </Button>
          </Reveal>
          <Grid columns={3}>
            {more.map((entry) => (
              <PostCard key={entry.slug} post={entry} hrefBase={postsPath} />
            ))}
          </Grid>
        </DetailSection>
        <CtaBand />
      </div>
    );
  }

  return notFound();
}
