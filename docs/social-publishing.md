# Social publishing

The site can turn a published document into a draft post for eight channels:
Facebook Post, Facebook Story, Instagram Post, Instagram Story, Google Business
Profile Update, Google Business Profile Photo, LinkedIn Feed and Email. Every
attempt is stored in **Social publishing → Social posts**; nothing is sent until
an administrator publishes, schedules or retries a row.

Connecting a provider runs its OAuth flow and stores the encrypted tokens in the
`social-connections` collection, so previews, publishing, test email and the post
log all speak to the provider APIs. There is no mock path: a channel whose
provider is not connected cannot publish.

## Enabling a channel

Two switches must both be on:

1. The group opts in under `src/content/groups.ts` with `social: [...]`.
2. **Settings → Social publishing → Channel switches** turns that channel on.

A channel is off until both are true. Turning a switch off hides the channel
from new drafts but keeps its template and history. The generated global for a
group has one tab per opted-in channel (`projects-social`, `threads-social`,
and so on).

A tab appears only while its channel is switched on here and its provider
account is connected, so a channel that cannot publish stays out of the group's
social screen.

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
real document resolves every token and image without saving anything, and the
preview names the item it used.

The tab opens on the platform's own post — a Facebook card, a story frame, an
Instagram post, a LinkedIn card, a Google Business update or the email as an
inbox renders it — with the template fields in a collapsed section underneath.

Tokens come from the group's live collection schema:

- `{{doc.title}}`, `{{doc.summary}}` and other scalar fields
- `{{#if doc.url}}…{{/if}}` and `{{#each doc.list}}…{{/each}}`
- existing `{{macros-key}}` macros
- `{{image.url}}` and `{{image.alt}}` inside email HTML

The token picker inserts a token at the caret. Unknown tokens, empty values and
character-limit overflow are warnings; required fields and hard provider limits
are errors. Empty-value warnings only name tokens the template actually uses.

Each channel has one image choice:

- **Automatic** uses the item's first image field, then its SEO image, then the
  section landing page's SEO image, then the Settings SEO image.
- **Media library** uses one image chosen on the tab.
- **None** publishes without an image.

Templates saved before this choice existed keep their old primary/fallback chain
until they are saved again. Every channel publishes one image, and a gallery
skips PDFs or videos until it finds a usable photo. The resolved image source
and a signed JPEG rendition are stored on each post; the providers fetch that
public HTTPS rendition. A custom alt override applies to every image choice.

Channel-specific notes:

- Facebook and Instagram stories are image-only: their photo-story APIs do not
  render text, so there are no text fields to fill in.
- Google Photo publishes to a chosen category (cover, profile, product, etc.),
  and defaults to **Additional photo** when the category is missing. The
  optional values match Google's Media category enum (`ADDITIONAL`, `TEAMS`).
- Email renders custom HTML with document tokens. The site wraps the body in
  its existing branded shell and appends a CASL footer with the business
  mailing address, consent basis and a signed unsubscribe link.
- The email image is always part of the message. **Attach the image as a file**
  also attaches a resized copy; it never removes the inline image.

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

The actual publish happens in `runSocialPublish`: it loads the selected
connection, decrypts its tokens, calls the provider adapter for the row's channel,
and stores the provider's remote id, URL and response. Facebook and Google photo
stories and posts upload the image first; Instagram uses Meta's container/publish
flow; LinkedIn initializes an image upload on the versioned REST API and publishes
through `/rest/posts`; email sends
through the site's Payload email adapter. Every provider call has a 20 second
network timeout (image uploads have 60 seconds), and a timeout after a write is
`needs-check`, not an automatic retry.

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
address and consent basis and refuses to send without them. **Send test to me**
validates the exact preview with the signed-in administrator's address and sends
it through the site email adapter.

## Credentials

Every credential can be stored in the CMS, in **Settings → Social publishing →
Server secrets**. A pasted value is sealed with a key derived from
`PAYLOAD_SECRET` before it is written to the `social-settings` global, is never
returned to the browser, and is loaded on boot, so no redeploy is needed after
saving. The card reports whether each credential is set, stored or managed by
the server.

Environment variables still win. A credential present in the deployment
environment is shown as managed by the server and cannot be replaced from that
form; remove it from the environment if you want to manage it in the CMS.

| Variable | Purpose |
| --- | --- |
| `SOCIAL_TOKEN_KEY` | AES key for provider tokens. Required before any account can be connected; outside production one is derived from `PAYLOAD_SECRET`. Link signing always uses `PAYLOAD_SECRET`, so adding this key never invalidates an existing link. |
| `META_APP_ID`, `META_APP_SECRET` | Meta app credentials. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Business Profile OAuth client. |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | LinkedIn app credentials. |

Generate a token key with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Keep `SOCIAL_TOKEN_KEY` stable after a provider is connected: it encrypts every
saved access and refresh token. Changing it makes existing connections
unreadable and they must be reconnected. If you store it in Server secrets, do
not also add it to the environment later: the environment would win and the
tokens saved under the stored key would need reconnecting. Stored credentials
are also unreadable if `PAYLOAD_SECRET` changes; paste them again if that happens.

A stored credential can be removed from the same card, and the token key must be at least 16 characters.

A stored copy that an environment variable shadows is still listed and can be removed without touching the environment. The card re-reads the stored values each time it loads, so a database hiccup does not make them look corrupted. The loaded values live in the server process: another replica keeps its own copy until it restarts (this site runs one container). A save from a Settings page that was open while another session changed the credentials is refused; reload the page and try again. When the stored values cannot be decrypted (for example after a `PAYLOAD_SECRET` change) the card says so and only replaces them after you save again.

Optional provider tuning: `META_SCOPES`, `META_GRAPH_VERSION`,
`LINKEDIN_VERSION`, `SOCIAL_DEFAULT_LOCALE`.

## Connecting

1. Store `SOCIAL_TOKEN_KEY` and the provider credentials in Server secrets, or
   supply them in the deployment environment. Settings shows **Live publishing**
   once the server can encrypt tokens and every provider has its credentials.
2. Register the exact callback URLs from Settings in each provider app.
3. Connect each provider from Settings, then choose the Page, Instagram account,
   Google account/location or LinkedIn profile/page in the same card.
4. Turn on the channel switches for the sections that should publish, save an
   Email identity if email is used, and create a post from a published document.
5. For email, use **Send test to me** first. It goes only to the signed-in admin
   and never to the template's CC/BCC lists. Then publish a row and check the log.

If Settings shows a missing credential name, that environment variable is not
visible to the server process; add it to the deployment, not to a source file.

Live publishing also needs provider-side setup this repository cannot supply:

- A Meta app with the Page, Instagram and content-publishing permissions, app
  review where required, and the exact callback URL.
- A Google Cloud OAuth client with the Business Profile API enabled and access
  to the verified location.
- A LinkedIn app with the required share permissions and an approved callback.
- An SMTP adapter for real email, plus a real CASL consent basis and unsubscribe
  flow review.

Without those credentials the Connect buttons stay disabled and name the missing
variables: nothing publishes until a provider is connected for real. Rows saved
by the old mock mode are deleted at boot, so a token no provider ever issued can
never reach one.

## Verification

Core tests cover token rendering, escaping, image fallbacks, provider adapters,
OAuth state, encryption, idempotency and channel-switch defaults. Site checks:

```sh
npx tsc --noEmit
pnpm test
pnpm lint
pnpm build
```

The provider adapters, OAuth exchange, token encryption, retry policy, image
renditions and email rendering are covered by unit tests, including the Page
token used for Instagram, LinkedIn token refresh, CC/BCC fan-out and provider
connection state. The admin was exercised locally against MongoDB: Settings,
connection readiness, channel switches, generated global previews, document
drafts and the post log. Real provider OAuth and publishing still need each
site's app credentials and app approvals; no test can supply those, and the first
live publish should be checked in the provider's own UI.
