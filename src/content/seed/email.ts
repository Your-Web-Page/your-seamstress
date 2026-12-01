/**
 * Seeded HTML for the Posts subscriber email.
 *
 * The complete email design lives here in the seed data. Post values use
 * tokens, the footer contact details and social profiles use site macro tokens
 * (`{{macros-key}}` for the name, `{{macros-key.url}}` for its link), and the
 * palette, type and brand all come from this site's email settings.
 */
import { SITE_EMAIL } from '../email/settings';
import { COMPANY } from './company';

const { theme } = SITE_EMAIL;
const tagline = SITE_EMAIL.tagline.replaceAll('&', '&amp;');

export const SUBSCRIBER_EMAIL_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>{{title}}</title>
  ${SITE_EMAIL.fontStyle}
  <style>
    @media only screen and (max-width:620px) {
      .email-pad { padding-left: 22px !important; padding-right: 22px !important; }
      .email-title { font-size: 34px !important; line-height: 1.08 !important; }
      .email-header { padding: 28px 18px 24px !important; }
      .email-footer { padding: 30px 20px 32px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${theme.page};color:${theme.ink};font-family:${theme.sans};-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">{{excerpt}}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:${theme.page};">
    <tr>
      <td align="center" style="padding:30px 12px 46px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:640px;border-collapse:separate;border-spacing:0;background:${theme.card};border:1px solid ${theme.rule};border-radius:6px;overflow:hidden;">
          <tr>
            <td class="email-header" style="background:${theme.wine};padding:36px 24px 30px;text-align:center;">
              <a href="${COMPANY.url}" style="display:inline-block;text-decoration:none;">
                <span style="display:block;color:${theme.page};font-family:${SITE_EMAIL.fontStack};font-size:48px;font-weight:400;line-height:0.95;letter-spacing:0.01em;">{{macros-site-name}}</span>
                <span style="display:block;width:34px;height:1px;margin:13px auto 10px;background:${theme.rose};opacity:0.55;"></span>
                <span style="display:block;color:${theme.rose};font-family:${theme.mono};font-size:9px;font-weight:700;letter-spacing:0.28em;line-height:1.4;text-transform:uppercase;">${tagline}</span>
              </a>
            </td>
          </tr>
          <tr>
            <td style="height:4px;background:${theme.primary};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="email-pad" style="padding:34px 36px 0;">
              <a href="{{articleUrl}}" style="display:block;text-decoration:none;"><img alt="{{heroAlt}}" src="{{heroUrl}}" style="display:block;width:100%;max-width:568px;height:auto;border:1px solid ${theme.rule};border-radius:4px;" width="568"></a>
            </td>
          </tr>
          <tr>
            <td class="email-pad" style="padding:46px 36px 0;">
              <p style="margin:0 0 18px;color:${theme.primary};font-family:${theme.mono};font-size:10px;font-weight:700;letter-spacing:0.22em;line-height:1.5;text-transform:uppercase;">
                <span style="display:inline-block;width:22px;height:1px;background:${theme.primary};vertical-align:middle;margin-right:10px;"></span>{{post-display-name}} / {{publishDate}}
              </p>
              <h1 class="email-title" style="margin:0 0 20px;color:${theme.primaryStrong};font-family:${theme.serif};font-size:46px;font-weight:400;letter-spacing:-0.025em;line-height:1.04;">{{title}}</h1>
              <p style="margin:0;color:${theme.body};font-family:${theme.sans};font-size:17px;line-height:1.7;">{{excerpt}}</p>
            </td>
          </tr>
          <tr>
            <td class="email-pad" style="padding:38px 36px 0;">
              <div style="border-top:1px solid ${theme.rule};font-size:0;line-height:0;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td class="email-pad" style="padding:30px 36px 8px;color:${theme.body};font-family:${theme.sans};font-size:16px;line-height:1.78;">
              {{content}}
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:30px 0 0;">
                <tr>
                  <td style="background:${theme.wine};border-radius:2px;">
                    <a href="{{articleUrl}}" style="display:inline-block;color:${theme.card};font-family:${theme.mono};font-size:11px;font-weight:700;letter-spacing:0.16em;line-height:1.2;text-decoration:none;text-transform:uppercase;padding:17px 28px;">Read the full {{post-singular}}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-footer" style="background:${theme.footer};padding:36px 24px 38px;">
              <p style="margin:0;text-align:center;color:${theme.page};font-family:${theme.serif};font-size:25px;line-height:1.25;">{{macros-site-name}}</p>
              <p style="margin:8px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;">{{macros-address}}</p>
              <p style="margin:8px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;">
                <a href="tel:{{macros-phone}}" style="color:${theme.rose};text-decoration:none;">{{macros-phone}}</a>
                <span style="color:${theme.separator};"> &middot; </span>
                <a href="mailto:{{macros-email}}" style="color:${theme.rose};text-decoration:none;">{{macros-email}}</a>
              </p>
              <p style="margin:8px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;">Open {{macros-hours}}</p>
              <p style="margin:8px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;">Questions? Visit the {{macros-contact-page}} to book a fitting.</p>
              <p style="margin:14px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;"><a href="{{macros-facebook.url}}" style="color:${theme.rose};text-decoration:none;">{{macros-facebook}}</a><span style="color:${theme.separator};"> &middot; </span><a href="{{macros-instagram.url}}" style="color:${theme.rose};text-decoration:none;">{{macros-instagram}}</a><span style="color:${theme.separator};"> &middot; </span><a href="{{macros-yelp.url}}" style="color:${theme.rose};text-decoration:none;">{{macros-yelp}}</a><span style="color:${theme.separator};"> &middot; </span><a href="{{macros-google.url}}" style="color:${theme.rose};text-decoration:none;">{{macros-google}}</a></p>
              <div style="width:34px;height:1px;background:${theme.rose};opacity:0.5;margin:22px auto 0;font-size:0;line-height:0;">&nbsp;</div>
              <p style="margin:18px 0 0;text-align:center;">
                <a href="{{unsubscribeUrl}}" style="color:${theme.onDark};font-family:${theme.sans};font-size:11px;line-height:1.6;text-decoration:underline;">Unsubscribe</a>
              </p>
              <p style="margin:12px 0 0;text-align:center;color:${theme.onDarkMuted};font-family:${theme.sans};font-size:11px;line-height:1.7;">You are receiving this because you subscribed to {{post-plural}}.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
