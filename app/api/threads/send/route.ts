import config from '@payload-config';
import { getPayload } from 'payload';
import { getServerSideURL } from '@/lib/get-url';
import { NewsletterMailer } from '@/lib/newsletter/NewsletterMailer';

export async function POST(request: Request) {
  const base = getServerSideURL();
  if (!base || request.headers.get('origin') !== base) {
    return Response.json(
      { message: 'Invalid request origin or site URL configuration.' },
      { status: 403 },
    );
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (!user) {
    return Response.json({ message: 'Authentication required.' }, { status: 401 });
  }

  if (!process.env.SMTP_HOST) {
    return Response.json(
      { message: 'Configure SMTP_HOST before sending threads.' },
      { status: 503 },
    );
  }

  let id: unknown;
  try {
    id = (await request.json()).id;
  } catch {
    return Response.json({ message: 'Invalid thread.' }, { status: 400 });
  }

  if (typeof id !== 'string' && typeof id !== 'number') {
    return Response.json({ message: 'Invalid thread.' }, { status: 400 });
  }

  try {
    const newsletter = await payload.findByID({
      collection: 'newsletter',
      id,
      draft: false,
      overrideAccess: false,
      depth: 2,
    });

    if (!newsletter || newsletter._status !== 'published') {
      return Response.json(
        { message: 'Publish the thread before sending.' },
        { status: 400 },
      );
    }

    const result = await new NewsletterMailer(payload, base).send(newsletter);

    const lastSentAt = result.sent > 0 ? new Date().toISOString() : null;
    let statusSaved = true;

    if (lastSentAt) {
      try {
        await payload.update({
          collection: 'newsletter',
          id: newsletter.id,
          data: { lastSentAt },
          overrideAccess: true,
          depth: 0,
        });
      } catch (error) {
        statusSaved = false;
        payload.logger.error({
          err: error,
          msg: 'Thread was emailed, but its last-sent date could not be saved.',
        });
      }
    }

    let message = result.failed
      ? `Sent to ${result.sent} subscribers; ${result.failed} deliveries failed. Sending again will resend to everyone who already received it.`
      : `Sent to ${result.sent} subscribers.`;

    if (!statusSaved) {
      message = `${message} The email was sent, but its last-sent date could not be saved. Check subscriber delivery before retrying.`;
    }

    return Response.json(
      {
        message,
        lastSentAt,
        sent: result.sent,
        failed: result.failed,
        ...(statusSaved ? {} : { warning: true }),
      },
      { status: result.failed ? 207 : 200 },
    );
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Thread send failed.' });
    return Response.json(
      {
        message:
          'Unable to send the thread. Check delivery before retrying to avoid duplicates.',
      },
      { status: 500 },
    );
  }
}
