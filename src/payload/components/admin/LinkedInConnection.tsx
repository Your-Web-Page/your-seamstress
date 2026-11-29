'use client';

/** Module for LinkedIn connection panel (payload/components/admin/LinkedInConnection.tsx). */

import { Banner, Button, FieldDescription, FieldLabel, useForm, useFormFields } from '@payloadcms/ui';
import { useState } from 'react';

const SAVE_TIMEOUT_MS = 15_000;

/** withTimeout. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('SAVE_TIMEOUT')), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); },
    );
  });
}

/** LinkedInConnection. */
export function LinkedInConnection() {
  const { submit } = useForm();
  const [actionError, setActionError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const values = useFormFields<{
    accessToken: string;
    accountName: string;
  }>(([fields]) => ({
    accessToken:
      typeof fields['linkedin.accessToken']?.value === 'string'
        ? fields['linkedin.accessToken'].value
        : '',
    accountName:
      typeof fields['linkedin.accountName']?.value === 'string'
        ? fields['linkedin.accountName'].value
        : '',
  }));

  const hasToken = Boolean(values.accessToken);
  const callbackUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/socials/linkedin/callback`
      : '/api/socials/linkedin/callback';

  async function connect() {
    setActionError('');
    setConnecting(true);
    try {
      const result = await withTimeout(
        submit({ overrides: {}, skipValidation: true }),
        SAVE_TIMEOUT_MS,
      );
      if (!result || !result.res.ok) {
        setActionError('Save the Social settings before connecting.');
        setConnecting(false);
        return;
      }
      window.location.href = new URL(
        '/api/socials/linkedin/connect',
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
      const response = await fetch('/api/socials/linkedin/disconnect', {
        method: 'POST',
        signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error('disconnect-failed');
      // Clear tokens in the form so the UI updates immediately.
      window.location.reload();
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
        <FieldLabel as="span" label="LinkedIn callback URL" />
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
        </div>
        <FieldDescription
          description="Add this exact URL to your LinkedIn app's Authorized Redirect URLs."
          path="linkedin.connection"
        />
      </div>

      {hasToken ? (
        <Banner type="success">
          {values.accountName ? `Connected as ${values.accountName}.` : 'Connected.'}
        </Banner>
      ) : (
        <Banner type="default">Not connected yet.</Banner>
      )}

      <div style={{ marginTop: '14px' }}>
        {hasToken ? (
          <Button
            buttonStyle="destructive"
            loading={disconnecting}
            onClick={disconnect}
            type="button"
          >
            Disconnect LinkedIn
          </Button>
        ) : (
          <Button
            buttonStyle="secondary"
            loading={connecting}
            onClick={connect}
            type="button"
          >
            Connect LinkedIn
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
