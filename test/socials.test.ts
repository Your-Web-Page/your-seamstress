import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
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
} from '@your-web-page/yourweb-core/lib/socials/meta-oauth';
import {
  publishFacebookPagePhoto,
  publishInstagramImage,
} from '@your-web-page/yourweb-core/lib/socials/meta-publish';
import {
  SocialPublishError,
  handleSocialPublishRequest,
  isPrivateUrl,
} from '@your-web-page/yourweb-core/lib/socials/publish-request';
import {
  fetchLinkedInOrganizations,
  publishLinkedInPost,
} from '@your-web-page/yourweb-core/lib/socials/linkedin';
import {
  describeGooglePostState,
  getGoogleLocalPost,
  publishGoogleProfilePost,
} from '@your-web-page/yourweb-core/lib/socials/google-profile';
import {
  socialLoginRedirect,
  socialRequestOriginAllowed,
  socialSettingsRedirect,
} from '@your-web-page/yourweb-core/lib/socials/oauth-route';
import {
  buildGoogleAuthorizationUrl,
  createGoogleOAuthState,
  exchangeGoogleCode,
  googleCallbackUrl,
  googleStateCookieName,
  googleStateCookiePath,
  listGoogleLocations,
  revokeGoogleToken,
} from '@your-web-page/yourweb-core/lib/socials/google-oauth';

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
  return new Request('https://yourseamstress.ca/api/core/socials/publish', {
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

test('shared social OAuth helpers keep redirects bounded and reject foreign origins', () => {
  const response = socialSettingsRedirect('https://yourseamstress.ca', {
    metaError: 'x'.repeat(500),
  });
  const location = new URL(response.headers.get('location') || '');

  assert.equal(response.status, 307);
  assert.equal(location.origin, 'https://yourseamstress.ca');
  assert.equal(location.pathname, '/admin/globals/social-integration');
  assert.equal(location.searchParams.get('metaError')?.length, 300);
  assert.equal(response.headers.get('cache-control'), 'no-store');

  const login = new URL(
    socialLoginRedirect('https://yourseamstress.ca').headers.get('location') || '',
  );
  assert.equal(login.pathname, '/admin/login');
  assert.equal(login.searchParams.get('redirect'), '/admin/globals/social-integration');

  const request = (origin?: string) =>
    new NextRequest('https://yourseamstress.ca/api/core/socials/google/disconnect', {
      method: 'POST',
      ...(origin ? { headers: { origin } } : {}),
    });
  assert.equal(
    socialRequestOriginAllowed(request('https://evil.example'), 'https://yourseamstress.ca'),
    false,
  );
  assert.equal(
    socialRequestOriginAllowed(request('https://yourseamstress.ca'), 'https://yourseamstress.ca'),
    true,
  );
  assert.equal(socialRequestOriginAllowed(request(), 'https://yourseamstress.ca'), true);
});

test('Meta platform helpers expose the supported channels', () => {
  assert.deepEqual([...META_PLATFORMS], ['facebook', 'instagram']);
  assert.equal(isMetaPlatform('facebook'), true);
  assert.equal(isMetaPlatform('instagram'), true);
  assert.equal(isMetaPlatform('posts'), false);
  assert.equal(metaCallbackUrl('https://example.com/', 'facebook'), 'https://example.com/api/core/socials/meta/facebook/callback');
  assert.equal(metaStateCookieName('instagram'), 'meta_oauth_state_instagram');
  assert.equal(metaStateCookiePath('instagram'), '/api/core/socials/meta/instagram');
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

test('Facebook photo publishing surfaces Graph errors without retrying permanent failures', async () => {
  let calls = 0;
  await assert.rejects(
    withFetch(
      () => {
        calls += 1;
        return jsonResponse({ error: { message: 'Page token expired' } }, 400);
      },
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
  assert.equal(calls, 1);
});

test('Facebook photo publishing retries transient Graph failures', async () => {
  let calls = 0;
  const result = await withFetch(
    () => {
      calls += 1;
      return calls === 1
        ? jsonResponse(
            {
              error: {
                message: 'An unknown error occurred',
                code: 1,
                is_transient: true,
              },
            },
            500,
          )
        : jsonResponse({ post_id: 'post-2' });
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

  assert.equal(result, 'post-2');
  assert.equal(calls, 2);
});

test('Instagram publishing retries a transient container creation failure', async () => {
  let mediaCalls = 0;
  const result = await withFetch(
    (url) => {
      if (url.pathname.endsWith('/ig-one/media')) {
        mediaCalls += 1;
        return mediaCalls === 1
          ? jsonResponse(
              { error: { message: 'An unexpected error has occurred', code: 2 } },
              500,
            )
          : jsonResponse({ id: 'container-1' });
      }
      if (url.pathname.endsWith('/container-1')) {
        return jsonResponse({ status_code: 'FINISHED' });
      }
      if (url.pathname.endsWith('/ig-one/media_publish')) {
        return jsonResponse({ id: 'post-1' });
      }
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
  assert.equal(mediaCalls, 2);
});

test('Instagram publishing waits while Meta is still processing the image', async () => {
  let statusCalls = 0;
  const result = await withFetch(
    (url) => {
      if (url.pathname.endsWith('/ig-one/media')) return jsonResponse({ id: 'container-1' });
      if (url.pathname.endsWith('/container-1')) {
        statusCalls += 1;
        return jsonResponse({
          status_code: statusCalls === 1 ? 'IN_PROGRESS' : 'FINISHED',
        });
      }
      if (url.pathname.endsWith('/ig-one/media_publish')) {
        return jsonResponse({ id: 'post-1' });
      }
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
  assert.equal(statusCalls, 2);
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

test('Instagram publishing recreates a container that fails processing once', async () => {
  let mediaCalls = 0;
  await assert.rejects(
    withFetch(
      (url) => {
        if (url.pathname.endsWith('/ig-one/media')) {
          mediaCalls += 1;
          return jsonResponse({ id: `container-${mediaCalls}` });
        }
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
  assert.equal(mediaCalls, 2);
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
            'https://yourseamstress.ca/api/core/socials/instagram-image?id=media-png-1',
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
    'https://example.com/api/core/socials/google/callback',
  );
  assert.equal(googleStateCookieName(), 'google_oauth_state');
  assert.equal(googleStateCookiePath(), '/api/core/socials/google');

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
  // The account chooser must appear on every connect, otherwise Google reuses
  // the browser's account and a second email can never be connected.
  assert.equal(url.searchParams.get('prompt'), 'select_account consent');
  assert.equal(url.searchParams.get('state'), 'state-token');
  assert.match(url.searchParams.get('scope') ?? '', /business\.manage/);
});

test('Google disconnect revokes the stored grant and tolerates failures', async () => {
  await withFetch(
    (url, init) => {
      assert.equal(url.hostname, 'oauth2.googleapis.com');
      assert.equal(url.pathname, '/revoke');
      assert.equal(init?.method, 'POST');
      assert.equal(new URLSearchParams(String(init?.body)).get('token'), 'refresh-1');
      return new Response('', { status: 200 });
    },
    async () => {
      assert.equal(await revokeGoogleToken('refresh-1'), true);
    },
  );

  await withFetch(
    () => new Response('invalid_token', { status: 400 }),
    async () => {
      assert.equal(await revokeGoogleToken('expired-token'), false);
    },
  );

  assert.equal(await revokeGoogleToken(''), false);
});

test('Google location listing explains a refused account instead of returning nothing', async () => {
  await withFetch(
    (url) => {
      if (url.hostname === 'mybusinessaccountmanagement.googleapis.com') {
        return jsonResponse({ accounts: [{ name: 'accounts/1', accountName: 'Your Seamstress' }] });
      }
      return jsonResponse(
        { error: { message: 'The caller does not have permission', status: 'PERMISSION_DENIED' } },
        403,
      );
    },
    async () => {
      await assert.rejects(listGoogleLocations('access-1'), (error: Error) => {
        assert.match(error.message, /403/);
        assert.match(error.message, /The caller does not have permission/);
        assert.match(error.message, /Business Information API/);
        return true;
      });
    },
  );
});

test('Google local posts report the state Google returns', async () => {
  const bodies: Record<string, unknown>[] = [];

  await withFetch(
    (url, init) => {
      if (init?.method === 'POST') bodies.push(JSON.parse(String(init?.body)));
      return jsonResponse({
        name: 'accounts/1/locations/2/localPosts/3',
        state: init?.method === 'POST' ? 'PROCESSING' : 'LIVE',
      });
    },
    async () => {
      const created = await publishGoogleProfilePost({
        accessToken: 'access-1',
        accountId: 'locations/2',
        callToActionUrl: 'https://yourseamstress.ca/posts/spring',
        imageUrl: 'https://yourseamstress.ca/image.jpg',
        summary: 'Spring copy',
      });
      assert.equal(created.id, 'accounts/1/locations/2/localPosts/3');
      assert.equal(created.state, 'PROCESSING');
      assert.deepEqual(created.state && bodies[0]?.media, [
        { mediaFormat: 'PHOTO', sourceUrl: 'https://yourseamstress.ca/image.jpg' },
      ]);

      const read = await getGoogleLocalPost({
        accessToken: 'access-1',
        name: 'accounts/1/locations/2/localPosts/3',
      });
      assert.equal(read.state, 'LIVE');
    },
  );

  assert.match(describeGooglePostState('PROCESSING'), /reviewing/);
  assert.match(describeGooglePostState('LIVE'), /From the owner/);
});

test('Google local posts without an image still publish and a rejection fails', async () => {
  const bodies: Record<string, unknown>[] = [];

  await withFetch(
    (_url, init) => {
      if (init?.method === 'POST') bodies.push(JSON.parse(String(init?.body)));
      return jsonResponse({ name: 'accounts/1/localPosts/3', state: 'LIVE' });
    },
    async () => {
      const post = await publishGoogleProfilePost({
        accessToken: 'access-1',
        accountId: 'accounts/1',
        imageUrl: '',
        summary: 'No image',
      });
      assert.equal(post.state, 'LIVE');
      assert.equal('media' in (bodies[0] ?? {}), false);
    },
  );

  await withFetch(
    () => jsonResponse({ name: 'accounts/1/localPosts/3', state: 'REJECTED' }),
    async () => {
      await assert.rejects(
        publishGoogleProfilePost({
          accessToken: 'access-1',
          accountId: 'accounts/1',
          imageUrl: '',
          summary: 'Rejected',
        }),
        /content policy/,
      );
    },
  );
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
