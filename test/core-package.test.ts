import assert from 'node:assert/strict';
import test from 'node:test';
import * as corePackage from '@your-web-page/yourweb-core';
import { createPayloadConfig, defineSite } from '@your-web-page/yourweb-core';
import {
  cmsCollectionCacheHooks,
  cmsGlobalCacheHooks,
  CMS_METADATA_REVALIDATE_PATHS,
} from '@your-web-page/yourweb-core/cache';
import { getCmsPage } from '@your-web-page/yourweb-core/lib/cms';
import { getPayloadSeedStatus, seedAllPayloadData } from '@your-web-page/yourweb-core/payload/seed';
import { Pages } from '@/collections/Pages';
import { contentRoutesWithDefaults, sectionPath } from '@your-web-page/yourweb-core/routing';

test('the package exposes the backend implementation seamstress consumes', () => {
  assert.equal(typeof createPayloadConfig, 'function');
  assert.equal(typeof defineSite, 'function');
  assert.equal(Pages.slug, 'pages');
  assert.equal(typeof seedAllPayloadData, 'function');
  assert.equal(typeof getPayloadSeedStatus, 'function');
  assert.equal(typeof getCmsPage, 'function');
  assert.equal(typeof cmsCollectionCacheHooks, 'function');
  assert.equal(typeof cmsGlobalCacheHooks, 'function');
  assert.ok(CMS_METADATA_REVALIDATE_PATHS.includes('/sitemap.xml'));
  // test/setup.ts declares the fixture site before any module loads.
  assert.equal(sectionPath('projects', contentRoutesWithDefaults(null)), '/projects');

  // The site owns its content schema; core must not quietly ship presets.
  for (const preset of [
    'Pages',
    'Services',
    'Projects',
    'Posts',
    'Faqs',
    'Testimonials',
    'ServicesPage',
    'ProjectsPage',
    'PostsPage',
    'FaqsPage',
    'TestimonialsPage',
    'ProjectTypes',
    'PostCategories',
    'TestimonialSources',
    'FaqCategories',
  ]) {
    assert.ok(!(preset in corePackage), `core still exports ${preset}`);
  }
});
