'use client';

/**
 * Lazy client boundaries for page blocks that are only needed on a few routes.
 *
 * CmsPageLayout is shared by every page. Statically importing these client
 * components there made the form picker, post/project browsers and newsletter
 * form part of every page's initial bundle, including the home page. Importing
 * them through `next/dynamic` keeps SSR for the routes that render them while
 * letting the browser skip their chunks everywhere else.
 */

import dynamic from 'next/dynamic';

/** Payload form with date/time pickers, file uploads and validation. */
export const LazyPayloadForm = dynamic(
  () => import('@/components/forms/PayloadForm').then((module) => module.PayloadForm),
);

/** Searchable/filterable post archive. */
export const LazyPostBrowser = dynamic(
  () => import('@/components/posts/PostBrowser').then((module) => module.PostBrowser),
);

/** Searchable/filterable project archive. */
export const LazyProjectBrowser = dynamic(
  () => import('@/components/projects/ProjectBrowser').then((module) => module.ProjectBrowser),
);

/** Newsletter subscribe form shown with post archives. */
export const LazyPostForm = dynamic(
  () => import('@/components/posts/PostForm').then((module) => module.PostForm),
);
