'use client';

import { useState } from 'react';
import { ConfirmationModal, useDocumentInfo, useField, useForm, useModal } from '@payloadcms/ui';

const MODAL_SLUG = 'send-newsletter';

/** UTC so the modal text is identical during SSR and hydration. */
function formatSentAt(value: string): string {
  const iso = new Date(value).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

export function SendNewsletter() {
  const { id, hasPublishedDoc } = useDocumentInfo();
  const { dispatchFields } = useForm();
  const { openModal, closeModal } = useModal();
  const { value: lastSentAt } = useField<string>({ path: 'lastSentAt' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const sentAt = typeof lastSentAt === 'string' && lastSentAt ? lastSentAt : null;
  const alreadySent = Boolean(sentAt);

  function requestSend() {
    if (!id) {
      setMessage('Save and publish this newsletter before sending it.');
      return;
    }
    if (!hasPublishedDoc) {
      setMessage('This newsletter is still a draft. Publish it before sending.');
      return;
    }
    setMessage('');
    openModal(MODAL_SLUG);
  }

  async function send() {
    if (!id) return;
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/newsletter/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      setMessage(result.message || 'Could not send the newsletter.');
      if (typeof result.lastSentAt === 'string') {
        dispatchFields({
          type: 'UPDATE',
          path: 'lastSentAt',
          value: result.lastSentAt,
          initialValue: result.lastSentAt,
        });
      }
    } catch {
      setMessage('The request failed. Check delivery before trying again to avoid duplicate emails.');
    } finally {
      setLoading(false);
      closeModal(MODAL_SLUG);
    }
  }

  return (
    <div style={{ marginBlock: '1rem' }}>
      <button
        type="button"
        onClick={requestSend}
        disabled={loading}
        className="btn btn--style-secondary btn--size-small"
      >
        {loading ? 'Sending…' : 'Send to subscribers'}
      </button>
      <p>
        {!id
          ? 'Save and publish this newsletter before sending.'
          : !hasPublishedDoc
            ? 'This newsletter is a draft. Publish it before sending.'
            : 'This sends the published version to all subscribers.'}
      </p>
      <p role="status">{message}</p>

      <ConfirmationModal
        modalSlug={MODAL_SLUG}
        heading={alreadySent ? 'This newsletter was already sent' : 'Send this newsletter?'}
        body={
          alreadySent
            ? `It was sent on ${formatSentAt(sentAt as string)}. Sending again emails every subscriber a second time, and it cannot be recalled.`
            : 'This sends the published version to every subscribed person. It cannot be recalled once it is sent.'
        }
        confirmLabel={alreadySent ? 'Send again' : 'Send to subscribers'}
        confirmingLabel="Sending…"
        cancelLabel="Cancel"
        onCancel={() => closeModal(MODAL_SLUG)}
        onConfirm={send}
      />
    </div>
  );
}
