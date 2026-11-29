'use client';

/** Module for social connection (payload/components/admin/SocialConnection.tsx). */

import {
  Banner,
  Button,
  CopyToClipboard,
  FieldDescription,
  FieldLabel,
  Select,
  useConfig,
  useForm,
  useFormFields,
} from '@payloadcms/ui';
import { useEffect, useRef, useState } from 'react';

/** Platform type. */
type Platform = 'facebook' | 'instagram';

/** MetaAccount type. */
type MetaAccount = {
  accessToken: string;
  id: string;
  name: string;
  pageId?: string;
};

const LABEL: Record<Platform, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
};

const SAVE_TIMEOUT_MS = 15_000;

/**
 * withTimeout.
 * @param promise - The promise parameter.
 * @param ms - The ms parameter.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('SAVE_TIMEOUT')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** readAccounts. */
function readAccounts(value: unknown): MetaAccount[] {
  let raw = value;

  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(raw)) return [];

  return raw.flatMap((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return [];

    const account = entry as Record<string, unknown>;
    const id = typeof account.id === 'string' ? account.id : '';
    const name = typeof account.name === 'string' ? account.name : '';
    const accessToken =
      typeof account.accessToken === 'string' ? account.accessToken : '';
    const pageId = typeof account.pageId === 'string' ? account.pageId : undefined;

    if (!id || !name) return [];

    return [{ id, name, accessToken, pageId }];
  });
}

/** ConnectionPanel. */
function ConnectionPanel({ platform }: { platform: Platform }) {
  const { config } = useConfig();
  const { dispatchFields, submit } = useForm();
  const [actionError, setActionError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const refreshAttempted = useRef(false);
  const values = useFormFields<{
    accountId: string;
    accountName: string;
    availableAccounts: unknown;
    token: string;
  }>(([fields]) => {
    const rawToken = fields[`meta.${platform}.accessToken`]?.value;
    const rawAccountId = fields[`meta.${platform}.accountId`]?.value;
    const rawAccountName = fields[`meta.${platform}.accountName`]?.value;

    return {
      accountId: typeof rawAccountId === 'string' ? rawAccountId : '',
      accountName: typeof rawAccountName === 'string' ? rawAccountName : '',
      availableAccounts: fields[`meta.${platform}.availableAccounts`]?.value,
      token: typeof rawToken === 'string' ? rawToken : '',
    };
  });

  const label = LABEL[platform];
  const hasToken = Boolean(values.token);
  const accounts = readAccounts(values.availableAccounts);
  const selectedId = values.accountId || accounts[0]?.id || '';
  const selectedName =
    values.accountName || accounts.find((account) => account.id === selectedId)?.name || '';
  const callbackUrl = `${config.serverURL.replace(/\/+$/, '')}/api/socials/meta/${platform}/callback`;

  useEffect(() => {
    if (
      refreshAttempted.current ||
      !hasToken ||
      accounts.length > 0 ||
      Boolean(values.accountName)
    ) {
      return;
    }

    refreshAttempted.current = true;
    const token = values.token;
    let cancelled = false;

    async function refreshAccount() {
      try {
        const response = await fetch(`/api/socials/meta/${platform}/refresh`, {
          method: 'POST',
          signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
        });

        if (!response.ok) return;

        const result = (await response.json()) as {
          account?: { id?: unknown; name?: unknown; pageId?: unknown };
        };
        const id = typeof result.account?.id === 'string' ? result.account.id : '';
        const name =
          typeof result.account?.name === 'string' ? result.account.name : '';
        const pageId =
          typeof result.account?.pageId === 'string' ? result.account.pageId : undefined;

        if (cancelled || !id || !name) return;

        dispatchFields({
          type: 'UPDATE',
          path: `meta.${platform}.accountId`,
          value: id,
          initialValue: id,
        });
        dispatchFields({
          type: 'UPDATE',
          path: `meta.${platform}.accountName`,
          value: name,
          initialValue: name,
        });
        dispatchFields({
          type: 'UPDATE',
          path: `meta.${platform}.availableAccounts`,
          value: [{ id, name, accessToken: token, pageId }],
          initialValue: [{ id, name, accessToken: token, pageId }],
        });
      } catch {
        // A reconnect remains available if the stored token has expired.
      }
    }

    void refreshAccount();

    return () => {
      cancelled = true;
    };
  }, [
    accounts.length,
    dispatchFields,
    hasToken,
    platform,
    values.accountName,
    values.token,
  ]);

  function selectAccount(nextId: string) {
    const account = accounts.find((candidate) => candidate.id === nextId);

    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.accountId`,
      value: nextId,
      initialValue: nextId,
    });
    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.accountName`,
      value: account?.name ?? '',
      initialValue: account?.name ?? '',
    });
    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.accessToken`,
      value: account?.accessToken ?? '',
      initialValue: account?.accessToken ?? '',
    });
  }

  function clearConnectionFields() {
    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.accessToken`,
      value: '',
      initialValue: '',
    });
    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.accountId`,
      value: '',
      initialValue: '',
    });
    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.accountName`,
      value: '',
      initialValue: '',
    });
    dispatchFields({
      type: 'UPDATE',
      path: `meta.${platform}.availableAccounts`,
      value: null,
      initialValue: null,
    });
  }

  async function connect() {
    setActionError('');
    setConnecting(true);

    try {
      // The connect route reads the persisted global, so save the form first.
      const result = await withTimeout(
        submit({ disableSuccessStatus: true }),
        SAVE_TIMEOUT_MS,
      );
      if (!result || !result.res.ok) {
        setActionError('Save the Social settings before connecting.');
        setConnecting(false);
        return;
      }

      window.location.href = new URL(
        `/api/socials/meta/${platform}/connect`,
        window.location.origin,
      ).toString();
    } catch (error) {
      setActionError(
        error instanceof Error && error.message === 'SAVE_TIMEOUT'
          ? 'Saving the Social settings timed out. Try again.'
          : 'The Social settings could not be saved. Try again.',
      );
      setConnecting(false);
    }
  }

  async function disconnect() {
    setActionError('');
    setDisconnecting(true);

    try {
      const response = await fetch(`/api/socials/meta/${platform}/disconnect`, {
        method: 'POST',
        signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
      });

      if (!response.ok) {
        throw new Error('disconnect-failed');
      }

      clearConnectionFields();
    } catch (error) {
      setActionError(
        error instanceof Error && error.name === 'TimeoutError'
          ? 'Disconnecting timed out. Try again.'
          : 'Could not disconnect. Try again.',
      );
    } finally {
      setDisconnecting(false);
    }
  }

  return (
    <div className="field-type" style={{ marginTop: '8px' }}>
      <div style={{ marginBottom: '16px' }}>
        <FieldLabel as="span" label={`${label} callback URL`} />
        <div style={{ alignItems: 'center', display: 'flex', gap: '8px' }}>
          <code
            style={{
              background: 'var(--theme-elevation-100)',
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: '3px',
              flex: 1,
              fontSize: '12px',
              overflowWrap: 'anywhere',
              padding: '8px 10px',
            }}
          >
            <a href={callbackUrl} rel="noopener noreferrer" target="_blank">
              {callbackUrl}
            </a>
          </code>
          <CopyToClipboard value={callbackUrl} />
        </div>
        <FieldDescription
          description="Add this exact URL to the Meta app's valid OAuth redirect URIs."
          path={`meta.${platform}.connection`}
        />
      </div>

      {hasToken ? (
        <Banner type="success">
          {selectedName ? `Connected as ${selectedName}.` : 'Connected.'}
        </Banner>
      ) : (
        <Banner type="default">Not connected yet.</Banner>
      )}

      {accounts.length ? (
        <div style={{ marginTop: '16px', maxWidth: '420px' }}>
          <FieldLabel
            as="label"
            htmlFor={`default-account-${platform}`}
            label="Connected account"
          />
          <Select
            inputId={`default-account-${platform}`}
            isClearable={false}
            isSearchable={false}
            onChange={(option) => {
              const next = Array.isArray(option) ? option[0] : option;
              if (next) selectAccount(String(next.value));
            }}
            options={accounts.map((account) => ({
              label: account.name,
              value: account.id,
            }))}
            placeholder="Select default account"
            value={
              accounts
                .filter((account) => account.id === selectedId)
                .map((account) => ({ label: account.name, value: account.id }))
            }
          />
          <FieldDescription
            description={`The ${label} account used when publishing.`}
            path={`meta.${platform}.accountId`}
          />
        </div>
      ) : selectedName ? (
        <div style={{ marginTop: '16px' }}>
          <FieldLabel as="span" label="Connected account" />
          <p style={{ margin: 0 }}>{selectedName}</p>
        </div>
      ) : null}

      <div style={{ marginTop: '14px' }}>
        {hasToken ? (
          <Button
            buttonStyle="destructive"
            loading={disconnecting}
            onClick={disconnect}
            type="button"
          >
            Disconnect {label}
          </Button>
        ) : (
          <Button
            buttonStyle="secondary"
            loading={connecting}
            onClick={connect}
            type="button"
          >
            Connect {label}
          </Button>
        )}
      </div>

      {actionError ? (
        <div style={{ marginTop: '12px' }}>
          <Banner type="danger">{actionError}</Banner>
        </div>
      ) : null}
    </div>
  );
}

/** FacebookConnection. */
export function FacebookConnection() {
  return <ConnectionPanel platform="facebook" />;
}

/** InstagramConnection. */
export function InstagramConnection() {
  return <ConnectionPanel platform="instagram" />;
}
