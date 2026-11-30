/** Module for route (app/api/admin/session/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getPreviewSecret } from '@yourweb/core/lib/preview/live-preview';
import { toPreviewPath } from '@yourweb/core/lib/preview/preview-paths';

const noStoreHeaders = {
  'Cache-Control': 'no-store',
  Vary: 'Cookie',
};

/**
 * Client-side gate for the public admin toolbar. Public pages are static, so
 * the toolbar cannot be rendered from the server; this endpoint tells the
 * browser whether the visitor has a Payload session and returns the signed
 * preview URL only to that session.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });

  if (!user) {
    // Anonymous visitors are the normal case on public pages, so answer 200.
    // A 401 here is logged by the browser as a console error on every navigation.
    return NextResponse.json({ signedIn: false }, { headers: noStoreHeaders });
  }

  const rawPath = request.nextUrl.searchParams.get('path') || '/';
  const path =
    rawPath.startsWith('/') && !rawPath.startsWith('//')
      ? rawPath.split('?')[0].split('#')[0]
      : '/';
  // The toolbar also runs on /preview; keep its links on the public page
  // instead of nesting /preview twice.
  const previewPath = toPreviewPath(path);

  const previewHref = `/api/draft/enable?${new URLSearchParams({
    path: previewPath,
    previewSecret: getPreviewSecret(),
  }).toString()}`;

  return NextResponse.json({ signedIn: true, previewHref }, { headers: noStoreHeaders });
}
