import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { resendAdapter } from '@payloadcms/email-resend';
import { requireEnv } from '@/lib/env';

export async function createEmailAdapter() {
  // A configured SMTP server wins so newsletter and form mail leave through the
  // same mailbox that receives replies; Resend is the fallback when SMTP is absent.
  const smtpConfigured = Boolean(process.env.SMTP_HOST);

  if (!smtpConfigured && process.env.RESEND_API_KEY) {
    return resendAdapter({
      apiKey: requireEnv('RESEND_API_KEY'),
      defaultFromAddress: requireEnv('EMAIL_FROM'),
      defaultFromName: requireEnv('EMAIL_FROM_NAME'),
    });
  }

  return nodemailerAdapter({
    defaultFromAddress: requireEnv('EMAIL_FROM'),
    defaultFromName: requireEnv('EMAIL_FROM_NAME'),
    transportOptions: smtpConfigured
      ? {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth:
            process.env.SMTP_USER && process.env.SMTP_PASS
              ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
              : undefined,
        }
      : undefined,
    skipVerify: true,
  });
}
