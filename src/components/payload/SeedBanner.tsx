'use client';

/** Module for seed banner (components/payload/SeedBanner.tsx). */

import { Button } from '@payloadcms/ui';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

/** SeedPostResponse interface. */
interface SeedPostResponse {
  ok: boolean;
  error?: string;
}

/** Admin dashboard button that triggers `POST /api/seed` to populate or refresh CMS data. */
export const SeedBanner: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSeed() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = (await response.json()) as SeedPostResponse;

      if (!response.ok || !data.ok) {
        setError(data.error || 'Could not seed Payload CMS data.');
        return;
      }

      router.refresh();
    } catch {
      setError('Network error while running seed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginBottom: '28px' }}>
      <Button
        onClick={handleSeed}
        disabled={loading}
        buttonStyle="primary"
        size="medium"
      >
        {loading ? 'Seeding…' : 'Seed site content'}
      </Button>

      {error ? (
        <p
          role="alert"
          style={{
            marginTop: '12px',
            marginBottom: 0,
            padding: '10px 12px',
            borderLeft: '4px solid #cc0000',
            background: 'var(--theme-elevation-100)',
            fontSize: '13px',
          }}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};
