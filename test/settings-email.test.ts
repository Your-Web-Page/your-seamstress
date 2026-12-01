import assert from 'node:assert/strict';
import test from 'node:test';
import {
  backfillSettingsEmail,
  syncMacroToSettingsEmail,
  syncSettingsEmailMacro,
  withEmailMacroSync,
  withSettingsEmail,
  withSocialEmail,
} from '@/payload/settings-email';

function settingsGlobal(): any {
  return {
    slug: 'settings',
    fields: [
      {
        type: 'tabs',
        tabs: [
          { label: 'General', fields: [] },
          { label: 'Section configuration', fields: [] },
        ],
      },
    ],
    hooks: { afterChange: [async () => {}] },
  };
}

test('withSettingsEmail adds the email group and preserves existing hooks', () => {
  const navigation = { slug: 'navigation', fields: [] };
  const [settings, other] = withSettingsEmail([settingsGlobal(), navigation as any]);

  assert.equal(other, navigation);
  const fields = settings.fields as any[];
  assert.equal(fields[0].tabs[0].fields[0].name, 'email');
  assert.equal(fields[0].tabs[0].fields[0].fields[0].name, 'address');
  assert.equal(fields[0].tabs[0].fields[0].fields[0].required, true);
  assert.equal(fields[0].tabs[1].fields.length, 0);
  assert.equal((settings.hooks as any).afterChange.length, 2);
});

test('withSocialEmail moves the Email tab into the site and validates it', () => {
  const social = {
    slug: 'social-integration',
    fields: [{ type: 'tabs', tabs: [{ label: 'Meta', fields: [] }] }],
    hooks: { beforeValidate: [async () => {}] },
  };
  const [result] = withSocialEmail([social as any]);
  const tabs = (result.fields[0] as any).tabs;

  assert.equal(tabs[0].label, 'Email');
  assert.equal(tabs[0].fields[0].name, 'email');
  assert.equal(tabs[0].fields[0].fields[0].name, 'enabled');
  assert.equal(tabs[0].fields[0].fields[0].defaultValue, true);
  assert.equal(result.hooks?.beforeValidate?.length, 2);

  const validate = result.hooks?.beforeValidate?.at(-1) as any;
  assert.throws(
    () => validate({ data: { email: { enabled: true } } }),
    /Title, From name, From email, Email template are required/,
  );
  assert.doesNotThrow(() =>
    validate({
      data: {
        email: {
          enabled: true,
          title: '{{title}}',
          fromName: 'Site',
          fromEmail: 'site@example.ca',
          template: '<p>{{title}}</p>',
        },
      },
    }),
  );
});

test('saving Settings email updates the existing Email macro', async () => {
  const updates: any[] = [];
  const payload: any = {
    find: async () => ({ docs: [{ id: 'macro-1', value: 'old@example.ca' }] }),
    update: async (args: any) => {
      updates.push(args);
      return args.data;
    },
  };

  await syncSettingsEmailMacro({
    doc: { email: { address: 'new@example.ca' } },
    req: { payload } as any,
  });

  assert.equal(updates.length, 1);
  assert.equal(updates[0].collection, 'macros');
  assert.equal(updates[0].id, 'macro-1');
  assert.equal(updates[0].data.value, 'new@example.ca');
  assert.ok(updates[0].data.link.url);
});

test('withEmailMacroSync adds a reverse sync to the macros collection', () => {
  const [macros, other] = withEmailMacroSync([
    { slug: 'macros', fields: [], hooks: { afterChange: [async () => {}] } } as any,
    { slug: 'pages', fields: [] } as any,
  ]);
  assert.equal(other.slug, 'pages');
  assert.equal(macros.hooks?.afterChange?.length, 2);
});

test('editing the Email macro writes the same address to Settings', async () => {
  const settingsUpdates: any[] = [];
  const payload: any = {
    findGlobal: async () => ({ email: { address: 'old@example.ca' } }),
    updateGlobal: async (args: any) => {
      settingsUpdates.push(args);
      return args.data;
    },
  };

  await syncMacroToSettingsEmail({
    doc: { key: 'email', value: 'new@example.ca' },
    req: { payload } as any,
  });

  assert.equal(settingsUpdates.length, 1);
  assert.equal(settingsUpdates[0].data.email.address, 'new@example.ca');

  settingsUpdates.length = 0;
  await syncMacroToSettingsEmail({
    doc: { key: 'phone', value: '902-000-0000' },
    req: { payload } as any,
  });
  assert.equal(settingsUpdates.length, 0);

  await syncMacroToSettingsEmail({
    doc: { key: 'email', value: 'not an email' },
    req: { payload } as any,
  });
  assert.equal(settingsUpdates.length, 0);
});

test('backfillSettingsEmail copies an existing macro into an empty field', async () => {
  const updates: any[] = [];
  const payload: any = {
    findGlobal: async () => ({ email: {} }),
    find: async () => ({ docs: [{ value: 'info@example.ca' }] }),
    updateGlobal: async (args: any) => {
      updates.push(args);
      return args.data;
    },
  };

  await backfillSettingsEmail(payload);
  assert.equal(updates.length, 1);
  assert.equal(updates[0].data.email.address, 'info@example.ca');

  updates.length = 0;
  payload.findGlobal = async () => ({ email: { address: 'set@example.ca' } });
  await backfillSettingsEmail(payload);
  assert.equal(updates.length, 0);
});

test('saving Settings email is a no-op without a macro or a change', async () => {
  let updates = 0;
  const payload: any = {
    find: async () => ({ docs: [] }),
    update: async () => {
      updates += 1;
    },
  };

  await syncSettingsEmailMacro({
    doc: { email: { address: 'new@example.ca' } },
    req: { payload } as any,
  });
  assert.equal(updates, 0);

  payload.find = async () => ({ docs: [{ id: 'macro-1', value: 'same@example.ca' }] });
  await syncSettingsEmailMacro({
    doc: { email: { address: 'same@example.ca' } },
    req: { payload } as any,
  });
  assert.equal(updates, 0);
});
