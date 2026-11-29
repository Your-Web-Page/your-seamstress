import assert from 'node:assert/strict';
import test from 'node:test';
import {
  META_PLATFORMS,
  buildMetaAuthorizationUrl,
  completeMetaOAuth,
  createMetaOAuthState,
  fetchCurrentMetaAccount,
  isMetaPlatform,
  metaCallbackUrl,
  metaStateCookieName,
  metaStateCookiePath,
} from '../src/lib/socials/meta-oauth';
import {
  publishFacebookPagePhoto,
  publishInstagramImage,
} from '../src/lib/socials/meta-publish';
import {
  SocialPublishError,
  handleSocialPublishRequest,
  isPrivateUrl,
} from '../src/lib/socials/publish-request';
import {
  fetchLinkedInOrganizations,
  publishLinkedInPost,
} from '../src/lib/socials/linkedin';
import {
  buildGoogleAuthorizationUrl,
  createGoogleOAuthState,
  exchangeGoogleCode,
  googleCallbackUrl,
  googleStateCookieName,
  googleStateCookiePath,
  listGoogleLocations,
} from '../src/lib/socials/google-oauth';

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

async function withFetch<T>(
  handler: (url: URL, init?: RequestInit) => Response | Promise<Response>,
  run: () => Promise<T>,
): Promise<T> {
  const original = globalThis.fetch;
  const calls: { init?: RequestInit; url: URL }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push({ init, url });
    return handler(url, init);
  }) as typeof fetch;

  try {
    return await run();
  } finally {
    globalThis.fetch = original;
  }
}

function requestWithOrigin(
  body: unknown,
  origin = 'https://yourseamstress.ca',
  contentType = 'application/json',
) {
  return new Request('https://yourseamstress.ca/api/socials/publish', {
    method: 'POST',
    headers: { origin, 'content-type': contentType },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function fakePayload(overrides: Record<string, unknown> = {}) {
  const payload: any = {
    auth: async () => ({ user: { id: 'user-1' } }),
    findByID: async () => ({
      id: 'post-1',
      slug: 'spring',
      title: 'Spring',
      excerpt: 'Spring copy',
      _status: 'published',
      image: null,
      meta: null,
    }),
    findGlobal: async ({ slug }: { slug: string }) =>
      slug === 'social-integration'
        ? { meta: { enabled: false } }
        : {
            meta: {},
            contentRoutes: {
              projects: { label: 'Projects', slug: 'projects' },
              posts: { label: 'Posts', slug: 'posts' },
              services: { label: 'Services', slug: 'services' },
              testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
              faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
            },
          },
    logger: { error() {} },
    update: async () => ({}),
    ...overrides,
  };
  return payload;
}

test('Meta platform helpers expose the supported channels', () => {
  assert.deepEqual([...META_PLATFORMS], ['facebook', 'instagram']);
  assert.equal(isMetaPlatform('facebook'), true);
  assert.equal(isMetaPlatform('instagram'), true);
  assert.equal(isMetaPlatform('posts'), false);
  assert.equal(metaCallbackUrl('https://example.com/', 'facebook'), 'https://example.com/api/socials/meta/facebook/callback');
  assert.equal(metaStateCookieName('instagram'), 'meta_oauth_state_instagram');
  assert.equal(metaStateCookiePath('instagram'), '/api/socials/meta/instagram');
});

test('Meta OAuth state is random and URL-safe', () => {
  const first = createMetaOAuthState();
  const second = createMetaOAuthState();
  assert.notEqual(first, second);
  assert.match(first, /^[A-Za-z0-9_-]+$/);
  assert.ok(first.length >= 40);
});

test('Meta authorization URLs include channel scopes and state', () => {
  const facebook = new URL(
    buildMetaAuthorizationUrl({
      appId: 'app-id',
      callbackUrl: 'https://example.com/callback',
      platform: 'facebook',
      state: 'state-token',
    }),
  );
  assert.equal(facebook.hostname, 'www.facebook.com');
  assert.equal(facebook.searchParams.get('client_id'), 'app-id');
  assert.equal(facebook.searchParams.get('redirect_uri'), 'https://example.com/callback');
  assert.equal(facebook.searchParams.get('response_type'), 'code');
  assert.equal(facebook.searchParams.get('auth_type'), 'rerequest');
  assert.match(facebook.searchParams.get('scope') || '', /pages_manage_posts/);

  const instagram = new URL(
    buildMetaAuthorizationUrl({
      appId: 'app-id',
      callbackUrl: 'https://example.com/callback',
      platform: 'instagram',
      state: 'state-token',
    }),
  );
  assert.match(instagram.searchParams.get('scope') || '', /instagram_content_publish/);
  assert.equal(instagram.searchParams.get('state'), 'state-token');
});

test('completeMetaOAuth selects a preferred Facebook Page', async () => {
  const result = await withFetch(
    (url) => {
      if (url.pathname.endsWith('/oauth/access_token') && url.searchParams.has('code')) {
        return jsonResponse({ access_token: 'short-token' });
      }
      if (url.pathname.endsWith('/oauth/access_token')) {
        return jsonResponse({ access_token: 'long-token' });
      }
      if (url.pathname.endsWith('/me/accounts')) {
        return jsonResponse({
          data: [
            { id: 'page-one', name: 'Page One', access_token: 'token-one' },
            { id: 'page-two', name: 'Page Two', access_token: 'token-two' },
          ],
        });
      }
      throw new Error(`Unexpected URL ${url}`);
    },
    () =>
      completeMetaOAuth({
        appId: 'app',
        appSecret: 'secret',
        code: 'code',
        platform: 'facebook',
        preferredAccountId: 'page-two',
        redirectUri: 'https://example.com/callback',
      }),
  );

  assert.equal(result.accountId, 'page-two');
  assert.equal(result.accountName, 'Page Two');
  assert.equal(result.accessToken, 'token-two');
  assert.equal(result.accounts.length, 2);
});

test('completeMetaOAuth maps an Instagram business account to its Page', async () => {
  const result = await withFetch(
    (url) => {
      if (url.pathname.endsWith('/oauth/access_token') && url.searchParams.has('code')) {
        return jsonResponse({ access_token: 'short-token' });
      }
      if (url.pathname.endsWith('/oauth/access_token')) {
        return jsonResponse({ access_token: 'long-token' });
      }
      return jsonResponse({
        data: [
          {
            id: 'page-one',
            name: 'Page One',
            access_token: 'page-token',
            instagram_business_account: { id: 'ig-one', username: 'studio' },
          },
        ],
      });
    },
    () =>
      completeMetaOAuth({
        appId: 'app',
        appSecret: 'secret',
        code: 'code',
        platform: 'instagram',
        redirectUri: 'https://example.com/callback',
      }),
  );

  assert.deepEqual(result, {
    accessToken: 'page-token',
    accountId: 'ig-one',
    accountName: 'studio',
    accounts: [{ accessToken: 'page-token', id: 'ig-one', name: 'studio', pageId: 'page-one' }],
  });
});

test('completeMetaOAuth reports missing Pages and Meta errors', async () => {
  await assert.rejects(
    withFetch(
      (url) => {
        if (url.pathname.endsWith('/oauth/access_token') && url.searchParams.has('code')) {
          return jsonResponse({ access_token: 'short-token' });
        }
        if (url.pathname.endsWith('/oauth/access_token')) {
          return jsonResponse({ access_token: 'long-token' });
        }
        return jsonResponse({ data: [] });
      },
      () =>
        completeMetaOAuth({
          appId: 'app',
          appSecret: 'secret',
          code: 'code',
          platform: 'facebook',
          redirectUri: 'https://example.com/callback',
        }),
    ),
    /No Facebook Page was returned/,
  );

  await assert.rejects(
    withFetch(
      () => jsonResponse({ error: { message: 'Invalid OAuth code' } }, 400),
      () =>
        completeMetaOAuth({
          appId: 'app',
          appSecret: 'secret',
          code: 'bad',
          platform: 'facebook',
          redirectUri: 'https://example.com/callback',
        }),
    ),
    /Invalid OAuth code/,
  );
});

test('fetchCurrentMetaAccount maps Facebook and Instagram profiles', async () => {
  const facebook = await withFetch(
    () => jsonResponse({ id: 'page-one', name: 'Page One' }),
    () => fetchCurrentMetaAccount({ platform: 'facebook', token: 'token' }),
  );
  assert.deepEqual(facebook, { accessToken: 'token', id: 'page-one', name: 'Page One' });

  const instagram = await withFetch(
    () =>
      jsonResponse({
        id: 'page-one',
        name: 'Page One',
        instagram_business_account: { id: 'ig-one', username: 'studio' },
      }),
    () => fetchCurrentMetaAccount({ platform: 'instagram', token: 'token' }),
  );
  assert.deepEqual(instagram, {
    accessToken: 'token',
    id: 'ig-one',
    name: 'studio',
    pageId: 'page-one',
  });
});

test('private image URLs are rejected before social publishing', () => {
  for (const url of [
    'http://localhost/image.jpg',
    'http://app.localhost/image.jpg',
    'http://printer.local/image.jpg',
    'http://127.0.0.1/image.jpg',
    'http://10.0.0.1/image.jpg',
    'http://172.16.0.1/image.jpg',
    'http://192.168.1.1/image.jpg',
    'http://100.64.0.1/image.jpg',
    'http://[::1]/image.jpg',
    'not a URL',
  ]) {
    assert.equal(isPrivateUrl(url), true, url);
  }

  for (const url of [
    'https://example.com/image.jpg',
    'http://8.8.8.8/image.jpg',
    'http://172.32.0.1/image.jpg',
  ]) {
    assert.equal(isPrivateUrl(url), false, url);
  }
});

test('Facebook photo publishing returns the post id', async () => {
  const result = await withFetch(
    (url) => {
      assert.match(url.pathname, /\/page-one\/photos$/);
      return jsonResponse({ post_id: 'post-1' });
    },
    () =>
      publishFacebookPagePhoto({
        accessToken: 'token',
        bytes: new Uint8Array([1, 2, 3]),
        caption: 'Caption',
        contentType: 'image/jpeg',
        filename: 'photo.jpg',
        pageId: 'page-one',
      }),
  );

  assert.equal(result, 'post-1');
});

test('Facebook photo publishing surfaces Graph errors', async () => {
  await assert.rejects(
    withFetch(
      () => jsonResponse({ error: { message: 'Page token expired' } }, 400),
      () =>
        publishFacebookPagePhoto({
          accessToken: 'token',
          bytes: new Uint8Array([1]),
          caption: 'Caption',
          contentType: 'image/png',
          filename: 'photo.png',
          pageId: 'page-one',
        }),
    ),
    /Page token expired/,
  );
});

test('Instagram publishing waits for a finished container then publishes it', async () => {
  const calls: string[] = [];
  const result = await withFetch(
    (url) => {
      calls.push(`${url.pathname}${url.searchParams.get('fields') ? '?status' : ''}`);
      if (url.pathname.endsWith('/ig-one/media')) return jsonResponse({ id: 'container-1' });
      if (url.pathname.endsWith('/container-1')) {
        return jsonResponse({ status_code: 'FINISHED' });
      }
      if (url.pathname.endsWith('/ig-one/media_publish')) return jsonResponse({ id: 'post-1' });
      throw new Error(`Unexpected URL ${url}`);
    },
    () =>
      publishInstagramImage({
        accessToken: 'token',
        caption: 'Caption',
        imageUrl: 'https://example.com/image.jpg',
        instagramUserId: 'ig-one',
      }),
  );

  assert.equal(result, 'post-1');
  assert.deepEqual(calls, [
    '/v27.0/ig-one/media',
    '/v27.0/container-1?status',
    '/v27.0/ig-one/media_publish',
  ]);
});

test('Instagram publishing reports processing failures', async () => {
  await assert.rejects(
    withFetch(
      (url) => {
        if (url.pathname.endsWith('/ig-one/media')) return jsonResponse({ id: 'container-1' });
        return jsonResponse({ status_code: 'ERROR', status: 'Media processing failed' });
      },
      () =>
        publishInstagramImage({
          accessToken: 'token',
          caption: 'Caption',
          imageUrl: 'https://example.com/image.jpg',
          instagramUserId: 'ig-one',
        }),
    ),
    /Media processing failed/,
  );
});

test('social publishing rejects foreign origins, anonymous callers and bad bodies', async () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';

  try {
    const foreign = await handleSocialPublishRequest({
      payload: fakePayload(),
      request: requestWithOrigin({ channel: 'facebook', id: '1' }, 'https://evil.example'),
    });
    assert.equal(foreign.status, 403);

    const anonymous = await handleSocialPublishRequest({
      payload: fakePayload({ auth: async () => ({ user: null }) }),
      request: requestWithOrigin({ channel: 'facebook', id: '1' }),
    });
    assert.equal(anonymous.status, 401);

    const invalidJson = await handleSocialPublishRequest({
      payload: fakePayload(),
      request: requestWithOrigin('{', 'https://yourseamstress.ca'),
    });
    assert.equal(invalidJson.status, 400);

    const invalidChannel = await handleSocialPublishRequest({
      payload: fakePayload(),
      request: requestWithOrigin({ channel: 'posts', id: '1' }),
    });
    assert.equal(invalidChannel.status, 400);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('social publishing refuses unpublished entries and unconnected channels', async () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';

  try {
    const draft = await handleSocialPublishRequest({
      payload: fakePayload({
        findByID: async () => ({
          id: 'post-1',
          slug: 'spring',
          title: 'Spring',
          excerpt: 'Spring copy',
          _status: 'draft',
          image: null,
          meta: null,
        }),
      }),
      request: requestWithOrigin({ channel: 'facebook', collection: 'posts', id: 'post-1' }),
    });
    assert.equal(draft.status, 400);
    assert.match((await draft.json()).message, /Publish the post/);

    const unconnected = await handleSocialPublishRequest({
      payload: fakePayload(),
      request: requestWithOrigin({ channel: 'facebook', collection: 'posts', id: 'post-1' }),
    });
    assert.equal(unconnected.status, 400);
    assert.match((await unconnected.json()).message, /Connect Facebook/);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('social publishing errors keep their status', () => {
  const error = new SocialPublishError('No account', 422);
  assert.equal(error.name, 'SocialPublishError');
  assert.equal(error.status, 422);
});

test('Instagram publishing routes non-JPEG project images through the JPEG converter when media id is present', async () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';
  const requestedUrls: string[] = [];

  try {
    const payload = fakePayload({
      findGlobal: async ({ slug }: { slug: string }) => {
        if (slug === 'social-integration') {
          return {
            meta: {
              enabled: true,
              instagram: {
                enabled: true,
                accessToken: 'ig-token',
                accountId: 'ig-one',
              },
            },
          };
        }
        return {
          contentRoutes: {
            projects: { label: 'Projects', slug: 'projects' },
            posts: { label: 'Posts', slug: 'posts' },
            services: { label: 'Services', slug: 'services' },
            testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
            faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
          },
          meta: {},
        };
      },
      findByID: async () => ({
        id: 'proj-1',
        slug: 'tailored-coat',
        title: 'Tailored Coat',
        summary: 'Custom wool coat tailoring.',
        _status: 'published',
        image: {
          id: 'media-png-1',
          url: '/media/coat.png',
          mimeType: 'image/png',
          width: 1200,
          height: 800,
          filesize: 500_000,
        },
        meta: null,
      }),
      update: async () => ({}),
    });

    const response = await withFetch(
      (url) => {
        requestedUrls.push(url.toString());
        if (url.pathname.endsWith('/media')) {
          assert.equal(
            url.searchParams.get('image_url'),
            'https://yourseamstress.ca/api/socials/instagram-image?id=media-png-1',
          );
          return jsonResponse({ id: 'container-1' });
        }
        if (url.pathname.endsWith('/container-1')) {
          return jsonResponse({ status_code: 'FINISHED' });
        }
        if (url.pathname.endsWith('/media_publish')) {
          return jsonResponse({ id: 'ig-post-1' });
        }
        throw new Error(`Unexpected URL: ${url}`);
      },
      () =>
        handleSocialPublishRequest({
          payload,
          request: requestWithOrigin({
            channel: 'instagram',
            collection: 'projects',
            id: 'proj-1',
          }),
        }),
    );

    assert.equal(response.status, 200);
    assert.equal((await response.json()).postId, 'ig-post-1');
    assert.equal(requestedUrls.length, 3);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('Google OAuth helpers expose the Business Profile endpoints', () => {
  assert.equal(
    googleCallbackUrl('https://example.com/'),
    'https://example.com/api/socials/google/callback',
  );
  assert.equal(googleStateCookieName(), 'google_oauth_state');
  assert.equal(googleStateCookiePath(), '/api/socials/google');

  const first = createGoogleOAuthState();
  const second = createGoogleOAuthState();
  assert.notEqual(first, second);
  assert.match(first, /^[A-Za-z0-9_-]+$/);
});

test('Google authorization URL requests offline business access', () => {
  const url = new URL(
    buildGoogleAuthorizationUrl({
      clientId: 'client-1',
      callbackUrl: 'https://example.com/callback',
      state: 'state-token',
    }),
  );

  assert.equal(url.hostname, 'accounts.google.com');
  assert.equal(url.searchParams.get('client_id'), 'client-1');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://example.com/callback');
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.equal(url.searchParams.get('access_type'), 'offline');
  assert.equal(url.searchParams.get('prompt'), 'consent');
  assert.equal(url.searchParams.get('state'), 'state-token');
  assert.match(url.searchParams.get('scope') ?? '', /business\.manage/);
});

test('Google code exchange returns access and refresh tokens', async () => {
  await withFetch(
    (url, init) => {
      assert.equal(url.hostname, 'oauth2.googleapis.com');
      assert.equal(init?.method, 'POST');
      const body = new URLSearchParams(String(init?.body));
      assert.equal(body.get('code'), 'auth-code');
      assert.equal(body.get('grant_type'), 'authorization_code');
      return jsonResponse({ access_token: 'access-1', refresh_token: 'refresh-1' });
    },
    async () => {
      const tokens = await exchangeGoogleCode({
        clientId: 'client-1',
        clientSecret: 'secret-1',
        code: 'auth-code',
        redirectUri: 'https://example.com/callback',
      });

      assert.deepEqual(tokens, { accessToken: 'access-1', refreshToken: 'refresh-1' });
    },
  );
});

test('Google code exchange surfaces provider errors', async () => {
  await withFetch(
    () => jsonResponse({ error: 'invalid_grant' }, 400),
    async () => {
      await assert.rejects(
        exchangeGoogleCode({
          clientId: 'client-1',
          clientSecret: 'secret-1',
          code: 'used-code',
          redirectUri: 'https://example.com/callback',
        }),
        /invalid_grant/,
      );
    },
  );
});

test('Google location listing flattens accounts into publishing resources', async () => {
  await withFetch(
    (url) => {
      if (url.hostname === 'mybusinessaccountmanagement.googleapis.com') {
        return jsonResponse({
          accounts: [{ name: 'accounts/111', accountName: 'Seamstress' }],
        });
      }
      if (url.hostname === 'mybusinessbusinessinformation.googleapis.com') {
        assert.equal(url.pathname, '/v1/accounts/111/locations');
        return jsonResponse({
          locations: [
            { name: 'locations/222', title: 'Charlottetown' },
            { name: 'locations/333', title: '' },
          ],
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const locations = await listGoogleLocations('access-1');

      assert.deepEqual(locations, [
        { id: 'accounts/111/locations/222', name: 'Charlottetown' },
        { id: 'accounts/111/locations/333', name: 'Seamstress' },
      ]);
    },
  );
});

test('LinkedIn organization listing returns the pages the member administers', async () => {
  await withFetch(
    (url) => {
      if (url.pathname.endsWith('/organizationAcls')) {
        assert.equal(url.searchParams.get('role'), 'ADMINISTRATOR');
        return jsonResponse({
          elements: [
            { organization: 'urn:li:organization:111' },
            { organization: 'urn:li:organization:222' },
          ],
        });
      }
      if (url.pathname.endsWith('/organizations/111')) {
        return jsonResponse({ localizedName: 'Your Seamstress' });
      }
      if (url.pathname.endsWith('/organizations/222')) {
        return jsonResponse({ message: 'forbidden' }, 403);
      }
      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const organizations = await fetchLinkedInOrganizations('access-1');

      assert.deepEqual(organizations, [
        { id: '111', name: 'Your Seamstress' },
        { id: '222', name: 'LinkedIn page 222' },
      ]);
    },
  );
});

test('LinkedIn posts are authored by the company page', async () => {
  let author = '';

  await withFetch(
    (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { author?: string };
      author = body.author ?? '';
      return new Response('{}', {
        status: 201,
        headers: { 'content-type': 'application/json', 'x-restli-id': 'urn:li:share:9' },
      });
    },
    async () => {
      const postId = await publishLinkedInPost({
        accessToken: 'access-1',
        organizationId: '111',
        text: 'A new thread',
      });

      assert.equal(postId, 'urn:li:share:9');
    },
  );

  assert.equal(author, 'urn:li:organization:111');
});
