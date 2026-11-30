import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProjects, filterPosts } from '@abdulmalik813/yourweb-core/lib/routing/filters';

const projects = [
  { id: 1, slug: 'one', title: 'One', type: 'Tailoring', tags: [], role: '', summary: '', challenge: '', approach: '', outcomes: [] },
  { id: 2, slug: 'two', title: 'Two', type: 'Embroidery', tags: [], role: '', summary: '', challenge: '', approach: '', outcomes: [] },
  { id: 3, slug: 'three', title: 'Three', type: 'Embroidery', tags: [], role: '', summary: '', challenge: '', approach: '', outcomes: [] },
] as any;

const posts = [
  { slug: 'guide', title: 'Guide', excerpt: 'Planning in Charlottetown', category: 'Guide', tags: ['Planning'], publishDate: '', isoDate: '', readTime: 5, meta: { title: 'SEO-only posts title', description: 'SEO-only posts description' }, sections: [{ heading: 'Local launch', paragraphs: ['Search engine optimization for Island businesses'], bullets: ['Mobile-first checklist'] }] },
  { slug: 'check', title: 'Checklist', excerpt: 'Launch list', category: 'Checklist', tags: [], publishDate: '', isoDate: '', readTime: 3, sections: [] },
] as any;

test('filters CMS documents by type and category', () => {
  assert.equal(filterProjects(projects, 'All').length, 3);
  assert.equal(filterProjects(projects, 'Tailoring').length, 1);
  assert.equal(filterPosts(posts, 'All', '').length, 2);
  assert.equal(filterPosts(posts, 'Guide', 'Charlottetown').length, 1);
  assert.equal(filterPosts(posts, 'All', 'not-found').length, 0);
  assert.equal(filterPosts(posts, 'All', 'Search engine optimization').length, 1);
  assert.equal(filterPosts(posts, 'All', 'SEO-only posts title').length, 1);
  assert.equal(filterPosts(posts, 'All', 'SEO-only posts description').length, 1);
});
