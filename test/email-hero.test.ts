import assert from 'node:assert/strict';
import test from 'node:test';
import { insertEmailHero } from '@/content/email/layout';

const mastheadThenBody = `<table><tr><td style="height:4px;background:#a3124a;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td>{{content}}</td></tr></table>`;
const editedWithoutMasthead = '<table><tr><td>{{content}}</td></tr></table>';

test('a saved template without the hero token receives the hero card', () => {
  const result = insertEmailHero(mastheadThenBody);
  assert.match(result, /<img[^>]+src="\{\{heroUrl\}\}"/);
  assert.ok(result.indexOf('{{heroUrl}}') < result.indexOf('{{content}}'));
});

test('a template with no masthead still gets the hero before the content', () => {
  const result = insertEmailHero(editedWithoutMasthead);
  assert.match(result, /<img[^>]+src="\{\{heroUrl\}\}"/);
  assert.ok(result.indexOf('{{heroUrl}}') < result.indexOf('{{content}}'));
});

test('a template that already has the hero is returned unchanged', () => {
  const source = '<img src="{{heroUrl}}">{{content}}';
  assert.equal(insertEmailHero(source), source);
  assert.equal(insertEmailHero(''), '');
});
