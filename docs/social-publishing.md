# Social publishing

The site can turn a published document into a draft post for eight channels:
Facebook Post, Facebook Story, Instagram Post, Instagram Story, Google Business
Profile Update, Google Business Profile Photo, LinkedIn Feed and Email. Every
attempt is stored in **Social publishing → Social posts**; nothing is sent until
an administrator publishes, schedules or retries a row.

The prototype defaults to mock mode. Mock mode exercises connection flows,
templates, previews, validation, jobs and test email, but it never contacts a
provider and never sends mail.

## Enabling a channel

Two switches must both be on:

1. The group opts in under `src/content/groups.ts` with `social: [...]`.
2. **Settings → Social publishing → Channel switches** turns that channel on.

A channel is off until both are true. Turning a switch off hides the channel
from new drafts but keeps its template and history. The generated global for a
group has one tab per opted-in channel (`projects-social`, `threads-social`,
and so on).

## Connections

**Settings → Social publishing** connects Meta, Google Business Profile and
LinkedIn. Server-side OAuth uses a single-use signed state, PKCE where the
provider supports it, and callback URLs built from `NEXT_PUBLIC_SERVER_URL`:

- `/api/core/social/callback/meta`
- `/api/core/social/callback/google`
- `/api/core/social/callback/linkedin`

Register those exact URLs in each provider app. After the callback, choose the
Facebook Page, Instagram professional account, Google location or LinkedIn
profile/company page in Settings. Access and refresh tokens are encrypted with
`SOCIAL_TOKEN_KEY` and stored in access-locked collections. They are never
returned to the browser, written to logs, exposed through REST/GraphQL/MCP or
included in a rendered post.

## Templates

Templates live with their content section in the sidebar, for example **From
the Shop social**. Each channel tab has a **Preview item** picker. Selecting a
real document resolves every token, image fallback, character count and warning
without saving anything.

Tokens come from the group's live collection schema:

- `{{doc.title}}`, `{{doc.summary}}` and other scalar fields
- `{{#if doc.url}}…{{/if}}` and `{{#each doc.list}}…{{/each}}`
- existing `{{macros-key}}` macros
- `{{image.url}}` and `{{image.alt}}` inside email HTML

The token picker inserts a token at the caret. Unknown tokens, empty values and
character-limit overflow are warnings; required fields and hard provider limits
are errors. Empty-value warnings only name tokens the template actually uses.

Image settings are a primary source plus ordered fallbacks. A source can be the
document's own image field, its SEO image, the section landing page's SEO image,
the Settings SEO image, or a specific Media image. The first usable image wins.
Array image fields can use the first image, a specific position or all images
for a carousel. The resolved image source is stored on each post.

Channel-specific notes:

- Facebook and Instagram stories do not render text supplied through their
  photo-story APIs; their text fields are saved as reference only.
- Google Photo publishes to a chosen category (cover, profile, product, etc.).
- Email renders custom HTML with document tokens. The site wraps the body in
  its existing branded shell and appends a CASL footer with the business
  mailing address, consent basis and a signed unsubscribe link.

## Publishing

**Create social posts** on a published document creates one draft per enabled
channel. A re-save does not create another post; the manual idempotency key
includes the document's updated timestamp.

**Social posts** shows every row. Draft rows have **Publish now** and a schedule
control. Failed rows can be retried. If a channel's Settings switch is turned
off after a row was drafted, scheduled or retried, publishing stops with a
`skipped` row and a message naming the switch; nothing is sent, and turning the
switch back on lets you publish that row. The same rule covers automatic and
reconciled posts, and the email test send. Rows with an unknown provider outcome are
marked `needs-check` and require an explicit confirmation after checking the
provider, because retrying blindly could publish twice.

Publishing is a Payload job (`social-publish`, one job per post). A retryable
failure is retried at 1, 5 and 15 minutes after the first attempt (four attempts
in total) and then marked failed. Timeouts and dropped connections with an
unknown outcome become `needs-check` instead of retrying, including a marketing
email whose SMTP connection dropped after a recipient may have been accepted.
Jobs run on the site's configured job queue; a local `next dev` run processes
default-queue jobs on the jobs schedule.

At boot the CMS repairs rows whose job died with the previous process: a post
left `queued` for ten minutes or a due `scheduled` row is queued again, and a
row left `publishing` past its lock becomes `needs-check` (never retried
blindly). In the log, a stale pending row also shows **Re-queue**, which uses the
same recovery path once the row is past its window. A `scheduled` row offers
**Publish now instead** at any time.

Auto-publish is a separate checkbox on each channel tab, off by default. It
only runs when a draft becomes published, never for a re-save, autosave, seed or
a document that was already published. It still obeys the global channel
switch.

Email rows need a **Consent basis (CASL)** on the Email tab before they can be
published. Recipients are sent one at a time; if SMTP fails partway through, the
job records who already received the mail and a retry sends only to the rest.

Sender identity, recipients and the compliance footer are captured when the row
is drafted, so a scheduled email keeps exactly what was previewed. Editing the
Settings identity affects new drafts and **Send test**; create the post again to
refresh an older row. Publishing re-checks that the row still has a mailing
address and consent basis and refuses to send without them. **Send test to me** validates the exact preview with the signed-in
administrator's address; in mock mode it reports what it validated and sends
nothing.

## Environment

Copy the social block from `.env.example`:

| Variable | Purpose |
| --- | --- |
| `SOCIAL_MODE` | `mock` (default) or `live`. |
| `SOCIAL_TOKEN_KEY` | AES key for provider tokens. Required in production; falls back to `PAYLOAD_SECRET` only outside production or in mock mode. |
| `META_APP_ID`, `META_APP_SECRET` | Meta app credentials. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Business Profile OAuth client. |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | LinkedIn app credentials. |

Optional provider tuning: `META_SCOPES`, `META_GRAPH_VERSION`,
`LINKEDIN_VERSION`, `SOCIAL_DEFAULT_LOCALE`, `SOCIAL_MOCK`.

## Live mode

Live publishing also needs provider-side setup this repository cannot supply:

- A Meta app with the Page, Instagram and content-publishing permissions, app
  review where required, and the exact callback URL.
- A Google Cloud OAuth client with the Business Profile API enabled and access
  to the verified location.
- A LinkedIn app with the required share permissions and an approved callback.
- An SMTP adapter for real email, plus a real CASL consent basis and unsubscribe
  flow review.

Without those credentials, leave `SOCIAL_MODE=mock`. Mock mode is intentionally
the default because it cannot post or email.

## Verification

Core tests cover token rendering, escaping, image fallbacks, provider adapters,
OAuth state, encryption, idempotency and channel-switch defaults. Site checks:

```sh
npx tsc --noEmit
pnpm test
pnpm lint
pnpm build
```

The prototype was exercised locally against MongoDB in mock mode: Settings,
connection/account pickers, channel switches, the generated global previews,
document drafts, the post log, Publish now, scheduling and a mock email test.
Real provider OAuth and live publishing remain unverified until credentials and
app approvals exist.
