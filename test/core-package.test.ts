import assert from 'node:assert/strict';
import test from 'node:test';
import * as coreCache from '@yourweb/core/cache';
import * as coreRouting from '@yourweb/core/routing';
import * as siteCache from '../src/lib/cache/cms-cache';
import * as siteRouting from '../src/lib/routing/content-routes';

test('the site cache module resolves to the core package implementation', () => {
  assert.equal(siteCache.cmsCollectionCacheHooks, coreCache.cmsCollectionCacheHooks);
  assert.equal(siteCache.cmsGlobalCacheHooks, coreCache.cmsGlobalCacheHooks);
  assert.equal(siteCache.cmsMediaCacheHooks, coreCache.cmsMediaCacheHooks);
  assert.equal(siteCache.cmsCollectionRevalidationPlan, coreCache.cmsCollectionRevalidationPlan);
  assert.equal(siteCache.CMS_METADATA_REVALIDATE_PATHS, coreCache.CMS_METADATA_REVALIDATE_PATHS);
});

test('the site route model resolves to the core package implementation', () => {
  assert.equal(siteRouting.DEFAULT_CONTENT_ROUTES, coreRouting.DEFAULT_CONTENT_ROUTES);
  assert.equal(siteRouting.sectionPath, coreRouting.sectionPath);
  assert.equal(siteRouting.validateSectionSlug, coreRouting.validateSectionSlug);
});
