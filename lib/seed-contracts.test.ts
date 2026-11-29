import assert from 'node:assert/strict';
import test from 'node:test';
import { MACROS, getSeedMacroMap, seedMacros } from './seed/macros';
import { FORM_COUNT, seedForms } from './seed/forms';
import { seedSettings, seedSocial } from './seed/globals';
import { SUBSCRIBER_EMAIL_HTML } from './seed/email';

test('the seed defines every contact macro and the email uses each one', () => {
  assert.deepEqual(MACROS.map((macro) => macro.key), ['phone', 'email', 'address', 'hours']);
  for (const macro of MACROS) {
    assert.ok(macro.title.trim());
    assert.ok(macro.value.trim());
  }

  for (const macro of MACROS) {
    assert.ok(
      SUBSCRIBER_EMAIL_HTML.includes(`{{macros-${macro.key}}}`),
      `subscriber email is missing ${macro.key}`,
    );
  }
});

test('seedMacros creates each seed macro and getSeedMacroMap indexes them', async () => {
  const created: any[] = [];
  const payload: any = {
    create: async (args: any) => {
      created.push(args);
      return { id: String(created.length), ...args.data };
    },
    find: async () => ({
      docs: MACROS.map((macro, index) => ({
        id: String(index + 1),
        ...macro,
        link: macro.link ? { url: macro.link.url, newTab: macro.link.newTab } : undefined,
      })),
    }),
  };

  assert.equal(await seedMacros(payload), MACROS.length);
  assert.equal(created.length, MACROS.length);
  assert.equal(created[0].collection, 'macros');

  const map = await getSeedMacroMap(payload);
  assert.deepEqual(Object.keys(map).sort(), ['address', 'email', 'hours', 'phone']);
  assert.equal(map.phone.value, '902-315-3691');
  assert.equal(map.phone.url, 'tel:+19023153691');
});

test('seedSocial and seedSettings use the complete subscriber email', async () => {
  const socialUpdates: any[] = [];
  const settingsUpdates: any[] = [];

  const socialPayload: any = {
    findGlobal: async () => ({ meta: {} }),
    updateGlobal: async (args: any) => {
      socialUpdates.push(args);
      return args.data;
    },
  };
  const settingsPayload: any = {
    updateGlobal: async (args: any) => {
      settingsUpdates.push(args);
      return args.data;
    },
  };

  await seedSocial(socialPayload);
  await seedSettings(settingsPayload);

  assert.equal(socialUpdates[0].slug, 'social');
  assert.equal(socialUpdates[0].data.email.template, SUBSCRIBER_EMAIL_HTML);
  assert.equal(socialUpdates[0].data.email.enabled, true);
  assert.equal(settingsUpdates[0].slug, 'settings');
  assert.equal(settingsUpdates[0].data.subscriberEmail.html, SUBSCRIBER_EMAIL_HTML);
});

test('seedForms creates the contact form with both branded emails', async () => {
  const created: any[] = [];
  const payload: any = {
    create: async (args: any) => {
      created.push(args);
      return { id: 'form-1', ...args.data };
    },
  };

  const result = await seedForms(payload);
  assert.deepEqual(result, { contactFormId: 'form-1', count: FORM_COUNT });
  assert.equal(created.length, FORM_COUNT);

  const form = created[0].data;
  assert.equal(form.title, 'Contact');
  assert.equal(form.fields.length, 8);
  assert.equal(form.emails.length, 2);
  assert.match(form.emails[0].htmlMessage, /New enquiry/);
  assert.match(form.emails[1].htmlMessage, /Thank you/);
  assert.match(form.emails[1].htmlMessage, /\{\{macros-phone\}\}/);
  assert.match(form.emails[1].htmlMessage, /\{\{macros-email\}\}/);
});
