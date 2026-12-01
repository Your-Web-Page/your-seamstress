/**
 * One-off local end-to-end check for the generated Press collection.
 *
 * Usage (disposable local database only):
 *   VERIFY_PRESS_OK=1 pnpm exec tsx scripts/verify-press.ts
 *
 * It seeds a Press entry when none exists, then signs in through the HTTP API
 * and exercises the publishing preview, the publish guards, /press, the detail
 * page and /sitemap.xml against the running dev server.
 */
export {};

if (process.env.VERIFY_PRESS_OK !== '1') {
  throw new Error(
    'Refusing to write verification data to the configured database. Run against a disposable database with VERIFY_PRESS_OK=1.',
  );
}

const envFile = process.argv[2] ?? '.env';
try {
  process.loadEnvFile(envFile);
} catch {
  // The shell may already provide the environment.
}

const { getPayload } = await import('payload');
const config = (await import('@payload-config')).default;
const { readFileSync } = await import('node:fs');
const { resolve } = await import('node:path');
const { textToLexical } = await import('@your-web-page/yourweb-core/payload/seed/lib/lexical');

// The dev server publishes the site URL as its server URL, so the API origin
// and the site origin are different hosts: use each where it belongs.
const apiBase = 'http://127.0.0.1:3001';
// The API routes only serve one origin: the site URL the server was built with.
const base = process.env.NEXT_PUBLIC_SERVER_URL?.trim() || apiBase;
// Public pages are fetched from whichever host actually answers.
const pageBase = apiBase;
const email = 'verify@yourseamstress.test';
const password = 'verify-press-local-1';

/** A tiny valid PNG, so the media document has real bytes. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const fromEnv = (name: string) => {
  try {
    const line = readFileSync(resolve(process.cwd(), '.env'), 'utf8')
      .split(/\r?\n/)
      .find((entry) => entry.startsWith(`${name}=`));
    return line?.split('=').slice(1).join('=').replace(/^"|"$/g, '').trim() ?? '';
  } catch {
    return '';
  }
};

const payload = await getPayload({ config });
// Generated site collections are not part of core's generated types, so the
// script takes the same documented cast that site code uses for them.
const db = payload as any;
const results: string[] = [];
const check = (label: string, ok: boolean, detail = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  return ok;
};

try {
  // 1. Collection and fields exist in the generated schema.
  const collection = payload.config.collections.find(
    (entry) => String(entry.slug) === 'press',
  );
  check('Press collection is registered', Boolean(collection));
  // A generated collection keeps the shared fields inside its Content tab; a
  // tab stores them under `tabs[].fields` rather than `fields`.
  const topLevel = (field: {
    fields?: unknown;
    name?: unknown;
    tabs?: unknown;
    type?: unknown;
  }): string[] => {
    if (field.type === 'tabs' && Array.isArray(field.tabs)) {
      return field.tabs.flatMap((tab) => topLevel(tab as typeof field));
    }
    if (Array.isArray(field.fields)) {
      return field.fields.flatMap((nested) => topLevel(nested as typeof field));
    }
    return 'name' in field && typeof field.name === 'string' ? [String(field.name)] : [];
  };
  // A generated collection puts every field in one Content tab, including the
  // Publishing tab's panel and overrides.
  const contentTab = (collection?.fields ?? []).find(
    (field) => field.type === 'tabs',
  ) as { tabs?: { fields?: unknown[] }[] } | undefined;
  const tabFields = (contentTab?.tabs ?? []).flatMap((tab) => tab.fields ?? []);
  const fieldNames = tabFields.flatMap((field) =>
    topLevel(field as { fields?: unknown; name?: unknown; type?: unknown }),
  );
  const namedFields = tabFields.flatMap((field) =>
    'name' in (field as object) && typeof (field as { name?: unknown }).name === 'string'
      ? [String((field as { name: string }).name)]
      : [],
  );
  check(
    'Press has the generated publishing fields',
    ['outlet', 'publishedOn', 'externalUrl'].every((name) => namedFields.includes(name)) &&
      ['publishing', 'publishingOverrides', 'facebookPublishedAt'].every((name) =>
        namedFields.includes(name),
      ) &&
      fieldNames.includes('text'),
    namedFields.slice(0, 14).join(','),
  );

  // 2. Seed an editor and one Press entry.
  const existingUser = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });
  const user =
    existingUser.docs[0] ??
    (await payload.create({
      collection: 'users',
      data: { email, name: 'Press verifier', password },
      overrideAccess: true,
    }));

  const existingEntry = await db.find({
    collection: 'press',
    where: { slug: { equals: 'local-verification' } },
    limit: 1,
    overrideAccess: true,
  });

  let pressEntry = existingEntry.docs[0];
  if (!pressEntry) {
    let media: { id: string | number } | undefined;
    try {
      media = await payload.create({
        collection: 'media',
        data: { alt: 'Verification image' },
        file: { name: 'verify.png', data: PNG, mimetype: 'image/png', size: PNG.length },
        overrideAccess: true,
      });
    } catch (error) {
      results.push(
        `FAIL  Media upload — ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    pressEntry = (await db.create({
      collection: 'press',
      data: {
        title: 'Local verification mention',
        slug: 'local-verification',
        outlet: 'Verification Gazette',
        summary: 'A seeded mention used to check the generated Press flow.',
        body: textToLexical('Body copy for the verification entry.'),
        ...(media ? { image: media.id } : {}),
        sortOrder: 1,
        _status: 'published',
      },
      overrideAccess: true,
    })) as typeof existingEntry.docs[number];
    check('Seeded a Press entry', true, `id ${pressEntry.id}`);
  } else {
    check('Seeded a Press entry', true, `reused id ${pressEntry.id}`);
  }
  check('Seeded an editor', Boolean(user.id));

  // 3. Sign in through the admin API.
  const login = await fetch(`${apiBase}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ email, password }),
  });
  const token = (await login.json().catch(() => ({}))) as { message?: string; token?: string };
  check(
    'Admin sign-in',
    login.ok && Boolean(token.token),
    `HTTP ${login.status} ${token.message ?? ''}`,
  );
  if (!token.token) throw new Error('Cannot continue without a session token.');
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `JWT ${token.token}`,
    Origin: base,
  };

  // 4. The composer preview returns the policy plan for the generated group.
  const preview = await fetch(`${apiBase}/api/core/publishing/preview`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ collection: 'press', id: pressEntry.id }),
  });
  const previewBody = (await preview.json().catch(() => ({}))) as {
    fields?: { key: string; value: string }[];
    message?: string;
    noun?: string;
    placements?: {
      enabled: boolean;
      imageUrl: string | null;
      label: string;
      placement: string;
      text: string;
    }[];
    policyEnforced?: boolean;
  };
  check(
    'Preview succeeds',
    preview.ok,
    preview.ok ? '' : `${preview.status} ${previewBody.message ?? ''}`,
  );
  check('Preview is policy enforced', previewBody.policyEnforced === true);
  const facebook = previewBody.placements?.find((item) => item.placement === 'facebook-feed');
  const story = previewBody.placements?.find((item) => item.placement === 'facebook-story');
  check('Facebook feed is enabled', facebook?.enabled === true);
  check(
    'Placement text is generated',
    Boolean(facebook?.text?.includes('Local verification mention')),
    JSON.stringify(facebook?.text ?? ''),
  );
  check('Placement image resolves', Boolean(facebook?.imageUrl), facebook?.imageUrl ?? '');
  check('Story placement stays off (no adapter)', story?.enabled === false);
  check(
    'Public URL uses the generated path',
    previewBody.fields?.find((field) => field.key === 'url')?.value ===
      `${fromEnv('NEXT_PUBLIC_SERVER_URL')}/press/local-verification` ||
      Boolean(
        previewBody.fields
          ?.find((field) => field.key === 'url')
          ?.value.endsWith('/press/local-verification'),
      ),
    previewBody.fields?.find((field) => field.key === 'url')?.value ?? '',
  );

  // 5. Publishing a disabled placement or an over-limit caption is refused.
  // Story placements have no adapter, so the policy keeps them disabled and the
  // publish path must refuse rather than calling a provider.
  const disabled = await fetch(`${apiBase}/api/core/socials/publish`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      channel: 'facebook',
      collection: 'press',
      id: pressEntry.id,
      placement: 'facebook-story',
    }),
  });
  const disabledBody = (await disabled.json().catch(() => ({}))) as { message?: string };
  check(
    'Disabled placement is refused',
    disabled.status === 409 && /not enabled/.test(disabledBody.message ?? ''),
    `${disabled.status} ${disabledBody.message ?? ''}`,
  );

  const longCaption = await fetch(`${apiBase}/api/core/socials/publish`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      caption: 'x'.repeat(2300),
      channel: 'instagram',
      collection: 'press',
      id: pressEntry.id,
    }),
  });
  const longBody = (await longCaption.json().catch(() => ({}))) as { message?: string };
  check(
    'Over-limit caption is refused',
    longCaption.status === 400 && /limit is 2200/.test(longBody.message ?? ''),
    `${longCaption.status} ${longBody.message ?? ''}`,
  );

  const anonymous = await fetch(`${apiBase}/api/core/publishing/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ collection: 'press', id: pressEntry.id }),
  });
  check('Preview requires a session', anonymous.status === 401, `HTTP ${anonymous.status}`);
  const foreign = await fetch(`${apiBase}/api/core/publishing/preview`, {
    method: 'POST',
    headers: { ...authHeaders, Origin: 'https://evil.example' },
    body: JSON.stringify({ collection: 'press', id: pressEntry.id }),
  });
  check('Preview rejects a foreign origin', foreign.status === 403, `HTTP ${foreign.status}`);

  // The admin may be opened on the loopback dev origin while the public site
  // URL points at production; the composer must still be able to preview.
  const localOrigin = await fetch(`${apiBase}/api/core/publishing/preview`, {
    method: 'POST',
    headers: { ...authHeaders, Origin: apiBase },
    body: JSON.stringify({ collection: 'press', id: pressEntry.id }),
  });
  check('Preview accepts the loopback admin origin', localOrigin.ok, `HTTP ${localOrigin.status}`);

  // 6. The public pages and sitemap show the entry.
  const index = await fetch(`${pageBase}/press`);
  const indexHtml = await index.text();
  check('Press index renders the entry', indexHtml.includes('Local verification mention'));

  const detail = await fetch(`${pageBase}/press/local-verification`);
  const detailHtml = await detail.text();
  check('Press detail renders', detail.ok && detailHtml.includes('Verification Gazette'));

  const missing = await fetch(`${pageBase}/press/does-not-exist`);
  check('Unknown Press slug is 404', missing.status === 404, `HTTP ${missing.status}`);

  const sitemap = await fetch(`${apiBase}/sitemap.xml`);
  const sitemapXml = await sitemap.text();
  check(
    'Sitemap includes the Press index and entry',
    sitemapXml.includes('/press<') && sitemapXml.includes('/press/local-verification<'),
    `${sitemap.status}, press mentions: ${(sitemapXml.match(/\/press[^<]*/g) ?? []).slice(0, 3).join(' | ')}`,
  );
} catch (error) {
  results.push(`FAIL  Aborted — ${error instanceof Error ? error.message : String(error)}`);
} finally {
  await payload.destroy();
  console.log(results.join('\n'));
  if (results.some((line) => line.startsWith('FAIL'))) process.exitCode = 1;
}
