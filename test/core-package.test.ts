import assert from 'node:assert/strict';
import test from 'node:test';
import { createPayloadConfig, defineSite } from '@abdulmalik813/yourweb-core';
import {
  cmsCollectionCacheHooks,
  cmsGlobalCacheHooks,
  CMS_METADATA_REVALIDATE_PATHS,
} from '@abdulmalik813/yourweb-core/cache';
import { getCmsPage } from '@abdulmalik813/yourweb-core/lib/cms';
import { Pages } from '@abdulmalik813/yourweb-core/payload/collections/Pages';
import { getPayloadSeedStatus, seedAllPayloadData } from '@abdulmalik813/yourweb-core/payload/seed';
import { DEFAULT_CONTENT_ROUTES, sectionPath } from '@abdulmalik813/yourweb-core/routing';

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
  assert.equal(sectionPath('projects', DEFAULT_CONTENT_ROUTES), '/projects');
});
