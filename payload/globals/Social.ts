import type { GlobalConfig } from 'payload';
import { SUBSCRIBER_EMAIL_TOKEN_HELP } from '../../lib/newsletter/template';

type EmailData = {
  enabled?: boolean | null;
  fromEmail?: string | null;
  fromName?: string | null;
  template?: string | null;
  title?: string | null;
};

type MetaAccountData = {
  accessToken?: string | null;
  id?: string | null;
  name?: string | null;
  pageId?: string | null;
};

type MetaChannelData = {
  accessToken?: string | null;
  accountId?: string | null;
  accountName?: string | null;
  availableAccounts?: MetaAccountData[] | null;
  enabled?: boolean | null;
};

type MetaData = {
  appId?: string | null;
  appSecret?: string | null;
  enabled?: boolean | null;
  facebook?: MetaChannelData | null;
  instagram?: MetaChannelData | null;
};

function clearChannel(channel: MetaChannelData | null | undefined): MetaChannelData {
  return {
    ...(channel ?? {}),
    accountId: '',
    accountName: '',
    availableAccounts: [],
    enabled: false,
    accessToken: '',
  };
}

function syncConnectedAccount(channel: MetaChannelData): MetaChannelData {
  const accounts = Array.isArray(channel.availableAccounts)
    ? channel.availableAccounts.filter(
        (account): account is MetaAccountData & { id: string; name: string } =>
          Boolean(
            account &&
              typeof account.id === 'string' &&
              account.id &&
              typeof account.name === 'string' &&
              account.name,
          ),
      )
    : [];

  if (!accounts.length) return channel;

  const selected =
    accounts.find((account) => account.id === channel.accountId) ?? accounts[0];

  return {
    ...channel,
    accessToken: selected.accessToken || channel.accessToken || '',
    accountId: selected.id,
    accountName: selected.name,
  };
}

type NormalizedMetaData = Omit<MetaData, 'facebook' | 'instagram'> & {
  facebook: MetaChannelData;
  instagram: MetaChannelData;
};

function normalizeMetaChannels(
  meta: MetaData,
  appId: string,
  appSecret: string,
): NormalizedMetaData {
  const canUseChannels = meta.enabled === true && Boolean(appId && appSecret);
  // Missing Meta credentials invalidate the connection. Clear the OAuth tokens
  // instead of leaving a channel pointing at an app that is gone. Assigning the
  // groups also handles hidden-group data being omitted from the save.
  const facebook = syncConnectedAccount(
    canUseChannels && meta.facebook?.enabled === true
      ? meta.facebook
      : clearChannel(meta.facebook),
  );
  const instagram = syncConnectedAccount(
    canUseChannels && meta.instagram?.enabled === true
      ? meta.instagram
      : clearChannel(meta.instagram),
  );

  return {
    ...meta,
    appId,
    appSecret,
    facebook,
    instagram,
  };
}

function metaIsClean(meta: MetaData): boolean {
  const appId = typeof meta.appId === 'string' ? meta.appId.trim() : '';
  const appSecret = typeof meta.appSecret === 'string' ? meta.appSecret.trim() : '';
  const clean = normalizeMetaChannels(
    {
      ...meta,
      facebook: meta.facebook ? { ...meta.facebook } : meta.facebook,
      instagram: meta.instagram ? { ...meta.instagram } : meta.instagram,
    },
    appId,
    appSecret,
  );

  return (
    meta.appId === clean.appId &&
    meta.appSecret === clean.appSecret &&
    meta.facebook?.enabled === clean.facebook?.enabled &&
    meta.facebook?.accessToken === clean.facebook?.accessToken &&
    meta.facebook?.accountId === clean.facebook?.accountId &&
    meta.facebook?.accountName === clean.facebook?.accountName &&
    JSON.stringify(meta.facebook?.availableAccounts ?? []) ===
      JSON.stringify(clean.facebook?.availableAccounts ?? []) &&
    meta.instagram?.enabled === clean.instagram?.enabled &&
    meta.instagram?.accessToken === clean.instagram?.accessToken &&
    meta.instagram?.accountId === clean.instagram?.accountId &&
    meta.instagram?.accountName === clean.instagram?.accountName &&
    JSON.stringify(meta.instagram?.availableAccounts ?? []) ===
      JSON.stringify(clean.instagram?.availableAccounts ?? [])
  );
}

export const Social: GlobalConfig = {
  slug: 'social',
  label: 'Social',
  admin: {
    description:
      'Choose which social channels can publish, connect the Meta app, and manage the email used for Threads.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        const email = data.email as EmailData | undefined;
        if (email?.enabled === true) {
          const required = [
            ['Title', email.title],
            ['From name', email.fromName],
            ['From email', email.fromEmail],
            ['Email template', email.template],
          ] as const;
          const missing = required
            .filter(([, value]) => !(typeof value === 'string' && value.trim()))
            .map(([label]) => label);

          if (missing.length) {
            throw new Error(
              `${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} required when email is enabled.`,
            );
          }
        }

        const meta = data.meta as MetaData | undefined;
        if (!meta) return data;

        const previousMeta = originalDoc?.meta as MetaData | undefined;
        const previousAppId =
          typeof previousMeta?.appId === 'string' ? previousMeta.appId.trim() : '';
        const previousAppSecret =
          typeof previousMeta?.appSecret === 'string' ? previousMeta.appSecret.trim() : '';
        const appId =
          typeof meta.appId === 'string' ? meta.appId.trim() : previousAppId;
        const appSecret =
          typeof meta.appSecret === 'string' ? meta.appSecret.trim() : previousAppSecret;

        data.meta = normalizeMetaChannels(meta, appId, appSecret);
        return data;
      },
    ],
    afterChange: [
      async ({ context, doc, req }) => {
        if (context?.skipSocialCleanup) return doc;

        const meta = doc.meta as MetaData | undefined;
        if (!meta || metaIsClean(meta)) return doc;

        const appId = typeof meta.appId === 'string' ? meta.appId.trim() : '';
        const appSecret = typeof meta.appSecret === 'string' ? meta.appSecret.trim() : '';
        const cleaned = normalizeMetaChannels(
          {
            ...meta,
            facebook: meta.facebook ? { ...meta.facebook } : meta.facebook,
            instagram: meta.instagram ? { ...meta.instagram } : meta.instagram,
          },
          appId,
          appSecret,
        );

        return req.payload.updateGlobal({
          slug: 'social',
          data: { meta: cleaned },
          context: { ...(req.context ?? {}), skipSocialCleanup: true },
          depth: 0,
          overrideAccess: true,
          req,
        });
      },
    ],
  },
  fields: [
    {
      name: 'oauthNotice',
      type: 'ui',
      admin: {
        components: {
          Field: '@/payload/components/admin/SocialOAuthNotice#SocialOAuthNotice',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Email',
          fields: [
            {
              name: 'email',
              type: 'group',
              label: 'Email',
              admin: {
                description:
                  'Email sends a Thread to subscribers. The sender and template below start with the site seed data.',
              },
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable email',
                },
                {
                  name: 'title',
                  type: 'text',
                  label: 'Title',
                  admin: {
                    condition: (_data, siblingData) => siblingData?.enabled === true,
                    description:
                      'The email title. Use {{title}} to insert the Thread title.',
                  },
                },
                {
                  name: 'fromName',
                  type: 'text',
                  label: 'From name',
                  admin: {
                    condition: (_data, siblingData) => siblingData?.enabled === true,
                    description: 'The sender name shown in the inbox for Thread emails.',
                  },
                },
                {
                  name: 'fromEmail',
                  type: 'email',
                  label: 'From email',
                  admin: {
                    condition: (_data, siblingData) => siblingData?.enabled === true,
                    description: 'The verified sender address used for Thread emails.',
                  },
                },
                {
                  name: 'template',
                  type: 'code',
                  label: 'Email template',
                  admin: {
                    condition: (_data, siblingData) => siblingData?.enabled === true,
                    description: `HTML for the Thread email. Available tokens: ${SUBSCRIBER_EMAIL_TOKEN_HELP}. Macro tokens use {{macros-key}}, for example {{macros-phone}} or {{macros-email}}; they only expand in emails.`,
                    language: 'html',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Meta',
          fields: [
            {
              name: 'meta',
              type: 'group',
              label: 'Meta app',
              admin: {
                description:
                  'Facebook and Instagram both use this Meta app. Enter the app ID and secret to show the channels below.',
              },
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable Meta',
                },
                {
                  name: 'appId',
                  type: 'text',
                  label: 'App ID',
                  admin: {
                    condition: (_data, siblingData) => siblingData?.enabled === true,
                    description:
                      'Meta for Developers → your app → App settings → Basic.',
                  },
                },
                {
                  name: 'appSecret',
                  type: 'text',
                  label: 'App secret',
                  admin: {
                    condition: (_data, siblingData) => siblingData?.enabled === true,
                    description:
                      'The Meta app secret. Both the app ID and secret are required before Facebook or Instagram can be enabled.',
                  },
                },
                {
                  name: 'channelsGuard',
                  type: 'ui',
                  admin: {
                    components: {
                      Field: '@/payload/components/admin/SocialMetaGuard#SocialMetaGuard',
                    },
                  },
                },
                {
                  name: 'facebook',
                  type: 'group',
                  label: 'Facebook',
                  admin: {
                    condition: (data, siblingData) => {
                      const meta = siblingData?.meta ?? siblingData;
                      return Boolean(
                        meta?.enabled === true &&
                          meta?.appId?.trim() &&
                          meta?.appSecret?.trim(),
                      );
                    },
                  },
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Enable Facebook',
                    },
                    {
                      name: 'connection',
                      type: 'ui',
                      admin: {
                        condition: (_data, siblingData) => siblingData?.enabled === true,
                        components: {
                          Field:
                            '@/payload/components/admin/SocialConnection#FacebookConnection',
                        },
                      },
                    },
                    {
                      name: 'accessToken',
                      type: 'text',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                    {
                      name: 'accountId',
                      type: 'text',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                    {
                      name: 'accountName',
                      type: 'text',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                    {
                      name: 'availableAccounts',
                      type: 'json',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                  ],
                },
                {
                  name: 'instagram',
                  type: 'group',
                  label: 'Instagram',
                  admin: {
                    condition: (data, siblingData) => {
                      const meta = siblingData?.meta ?? siblingData;
                      return Boolean(
                        meta?.enabled === true &&
                          meta?.appId?.trim() &&
                          meta?.appSecret?.trim(),
                      );
                    },
                  },
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Enable Instagram',
                    },
                    {
                      name: 'connection',
                      type: 'ui',
                      admin: {
                        condition: (_data, siblingData) => siblingData?.enabled === true,
                        components: {
                          Field:
                            '@/payload/components/admin/SocialConnection#InstagramConnection',
                        },
                      },
                    },
                    {
                      name: 'accessToken',
                      type: 'text',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                    {
                      name: 'accountId',
                      type: 'text',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                    {
                      name: 'accountName',
                      type: 'text',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                    {
                      name: 'availableAccounts',
                      type: 'json',
                      admin: { hidden: true },
                      access: {
                        read: ({ req }) => Boolean(req.user),
                        update: ({ req }) => Boolean(req.user),
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
