/** Module for LinkedIn OAuth and publishing (lib/socials/linkedin.ts). */
import { randomBytes } from 'node:crypto';

const LINKEDIN_API_BASE = 'https://api.linkedin.com/v2';
const LINKEDIN_AUTH_BASE = 'https://www.linkedin.com/oauth/v2';
const LINKEDIN_REQUEST_TIMEOUT_MS = 20_000;

/** LinkedIn OAuth scopes required for posting. */
const LINKEDIN_SCOPES = ['openid', 'profile', 'w_member_social'];

/** LinkedIn cookie / redirect path helpers. */
export function linkedinStateCookieName(): string {
  return 'linkedin_oauth_state';
}

export function linkedinStateCookiePath(): string {
  return '/api/socials/linkedin';
}

export function linkedinCallbackUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/api/socials/linkedin/callback`;
}

/** Generate a cryptographically random URL-safe OAuth state token. */
export function createLinkedInOAuthState(): string {
  return randomBytes(32).toString('base64url');
}

/** Build the LinkedIn OAuth authorization URL. */
export function buildLinkedInAuthorizationUrl({
  clientId,
  callbackUrl,
  state,
}: {
  clientId: string;
  callbackUrl: string;
  state: string;
}): string {
  const url = new URL(`${LINKEDIN_AUTH_BASE}/authorization`);
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: LINKEDIN_SCOPES.join(' '),
    state,
  }).toString();
  return url.toString();
}

/** LinkedInTokenResponse type. */
type LinkedInTokenResponse = {
  access_token?: unknown;
  expires_in?: unknown;
  error?: unknown;
  error_description?: unknown;
};

/** Exchange an authorization code for an access token. */
export async function exchangeLinkedInCode({
  clientId,
  clientSecret,
  code,
  redirectUri,
}: {
  clientId: string;
  clientSecret: string;
  code: string;
  redirectUri: string;
}): Promise<{ accessToken: string }> {
  const response = await fetch(`${LINKEDIN_AUTH_BASE}/accessToken`, {
    cache: 'no-store',
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }).toString(),
    signal: AbortSignal.timeout(LINKEDIN_REQUEST_TIMEOUT_MS),
  });

  const result = (await response.json().catch(() => ({}))) as LinkedInTokenResponse;

  if (!response.ok || typeof result.access_token !== 'string' || !result.access_token) {
    const errorMsg =
      typeof result.error_description === 'string'
        ? result.error_description
        : typeof result.error === 'string'
          ? result.error
          : `LinkedIn token exchange failed (${response.status}).`;
    throw new Error(errorMsg);
  }

  return { accessToken: result.access_token };
}

/** LinkedInProfileResponse type. */
type LinkedInProfileResponse = {
  sub?: unknown;
  name?: unknown;
  error?: unknown;
  message?: unknown;
};

/** Fetch the authenticated member's profile (id + display name) using OpenID Connect userinfo. */
export async function fetchLinkedInProfile(accessToken: string): Promise<{
  id: string;
  name: string;
}> {
  const response = await fetch(`${LINKEDIN_API_BASE}/userinfo`, {
    cache: 'no-store',
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(LINKEDIN_REQUEST_TIMEOUT_MS),
  });

  const result = (await response.json().catch(() => ({}))) as LinkedInProfileResponse;

  if (!response.ok) {
    const msg =
      typeof result.message === 'string'
        ? result.message
        : `Could not fetch LinkedIn profile (${response.status}).`;
    throw new Error(msg);
  }

  const id = typeof result.sub === 'string' ? result.sub : '';
  const name = typeof result.name === 'string' ? result.name : '';

  if (!id) {
    throw new Error('LinkedIn did not return a member ID.');
  }

  return { id, name: name || 'LinkedIn member' };
}

/** LinkedInRegisterUploadResponse type. */
type LinkedInRegisterUploadResponse = {
  value?: {
    asset?: unknown;
    uploadMechanism?: {
      'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'?: {
        uploadUrl?: unknown;
      };
    };
  };
  message?: unknown;
};

/**
 * Register and upload an image binary to LinkedIn Assets API, returning the
 * `urn:li:digitalmediaAsset:...` URN.
 */
export async function uploadLinkedInImage({
  accessToken,
  bytes,
  contentType,
  memberId,
}: {
  accessToken: string;
  bytes: Uint8Array;
  contentType: string;
  memberId: string;
}): Promise<string> {
  const registerResponse = await fetch(`${LINKEDIN_API_BASE}/assets?action=registerUpload`, {
    cache: 'no-store',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify({
      registerUploadRequest: {
        recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
        owner: `urn:li:person:${memberId}`,
        serviceRelationships: [
          {
            relationshipType: 'OWNER',
            identifier: 'urn:li:userGeneratedContent',
          },
        ],
      },
    }),
    signal: AbortSignal.timeout(LINKEDIN_REQUEST_TIMEOUT_MS),
  });

  const registerResult = (await registerResponse
    .json()
    .catch(() => ({}))) as LinkedInRegisterUploadResponse;

  const asset =
    typeof registerResult.value?.asset === 'string' ? registerResult.value.asset : '';
  const uploadUrl =
    typeof registerResult.value?.uploadMechanism?.[
      'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'
    ]?.uploadUrl === 'string'
      ? registerResult.value.uploadMechanism[
          'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'
        ].uploadUrl
      : '';

  if (!registerResponse.ok || !asset || !uploadUrl) {
    const msg =
      typeof registerResult.message === 'string'
        ? registerResult.message
        : `LinkedIn failed to register image upload (${registerResponse.status}).`;
    throw new Error(msg);
  }

  const uploadResponse = await fetch(uploadUrl, {
    cache: 'no-store',
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': contentType,
    },
    body: Buffer.from(bytes),
    signal: AbortSignal.timeout(LINKEDIN_REQUEST_TIMEOUT_MS),
  });

  if (!uploadResponse.ok) {
    throw new Error(`LinkedIn image upload failed (${uploadResponse.status}).`);
  }

  return asset;
}

/** LinkedInUGCResponse type. */
type LinkedInUGCResponse = {
  id?: unknown;
  message?: unknown;
  status?: unknown;
};

/**
 * Publish a text + optional image/article post to a member's LinkedIn feed using
 * the UGC Posts API.
 */
export async function publishLinkedInPost({
  accessToken,
  memberId,
  text,
  mediaAssetUrn,
  linkUrl,
  title,
}: {
  accessToken: string;
  memberId: string;
  text: string;
  mediaAssetUrn?: string;
  linkUrl?: string;
  title?: string;
}): Promise<string> {
  const author = `urn:li:person:${memberId}`;

  // Clamp text to LinkedIn's 3 000 character limit.
  const commentary = text.slice(0, 3000);

  type ContentType = 'ARTICLE' | 'IMAGE' | 'NONE';
  let media: Array<Record<string, unknown>> | undefined;
  let contentType: ContentType = 'NONE';

  if (mediaAssetUrn) {
    media = [
      {
        status: 'READY',
        media: mediaAssetUrn,
        ...(title ? { title: { text: title.slice(0, 200) } } : {}),
      },
    ];
    contentType = 'IMAGE';
  } else if (linkUrl) {
    media = [
      {
        status: 'READY',
        originalUrl: linkUrl,
        ...(title ? { title: { text: title.slice(0, 200) } } : {}),
      },
    ];
    contentType = 'ARTICLE';
  }

  const body: Record<string, unknown> = {
    author,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text: commentary },
        shareMediaCategory: contentType,
        ...(media ? { media } : {}),
      },
    },
    visibility: {
      'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
    },
  };

  const response = await fetch(`${LINKEDIN_API_BASE}/ugcPosts`, {
    cache: 'no-store',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(LINKEDIN_REQUEST_TIMEOUT_MS),
  });

  // The post ID is returned in the `X-RestLi-Id` header or in `id` on the body.
  const postId =
    response.headers.get('x-restli-id') ||
    response.headers.get('X-RestLi-Id') ||
    response.headers.get('x-linkedin-id') ||
    '';

  const result = (await response.json().catch(() => ({}))) as LinkedInUGCResponse;

  if (!response.ok) {
    const msg =
      typeof result.message === 'string'
        ? result.message
        : `LinkedIn rejected the post (${response.status}).`;
    throw new Error(msg);
  }

  const id =
    postId ||
    (typeof result.id === 'string' ? result.id : '') ||
    'linkedin-post';

  return id;
}
