import assert from 'node:assert/strict';
import test from 'node:test';
import { withSocialEmail } from '@/payload/settings-email';

test('withSocialEmail keeps only the site-wide email switch', () => {
  const social = {
    slug: 'social-integration',
    fields: [{ type: 'tabs', tabs: [{ label: 'Meta', fields: [] }] }],
    hooks: { beforeValidate: [async () => {}] },
  };
  const [result, other] = withSocialEmail([
    social as any,
    { slug: 'settings', fields: [] } as any,
  ]);
  const tabs = (result.fields[0] as any).tabs;

  assert.equal(other.slug, 'settings');
  assert.equal(tabs[0].label, 'Email');
  assert.equal(tabs[0].fields[0].name, 'email');
  const emailFields = tabs[0].fields[0].fields;
  assert.equal(emailFields[0].name, 'enabled');
  assert.equal(emailFields[0].defaultValue, true);
  // Legacy copy stays hidden so an unseeded site keeps working, but the only
  // editable control is the site-wide switch.
  assert.ok(emailFields.slice(1).every((field: any) => field.admin?.hidden === true));
  assert.equal(result.hooks?.beforeValidate?.length, 1);
});

test('withSocialEmail leaves a global without tabs as it was', () => {
  const social = { slug: 'social-integration', fields: [{ name: 'meta', type: 'group', fields: [] }] };
  const [result] = withSocialEmail([social as any]);
  const fields = result.fields as any[];

  assert.equal(fields[0].name, 'meta');
  assert.equal(fields[1].type, 'tabs');
  assert.equal(fields[1].tabs[0].label, 'Email');
});
