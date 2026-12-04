'use client';

/**
 * Site Tools dashboard, rendered inside the `site-tools` global.
 *
 * Built from Payload's admin components (Button, Banner, CheckboxInput)
 * so the page follows the panel theme instead of carrying its own markup and
 * palette. This dashboard also owns the three controls that used to live
 * elsewhere: the live-editing switch (formerly its own global), the content
 * reseed and the cache clear (both formerly a panel inside Settings).
 */
import { Banner, Button, CheckboxInput, toast, useConfig } from '@payloadcms/ui';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

/** Core's dispatcher for tools that are not Payload collections. */
const CORE_API = '/api/core';

/** What reseeding replaces. Same wording the Settings panel used. */
const SEED_WARNING =
  'Replaces seeded pages, section landing content, navigation and footer, Settings, posts, projects, services, FAQs, testimonials and forms. It clears form submissions; users are kept.';

/** One destination on the dashboard. */
type ToolCard = {
  body: string;
  href: string;
  secondary?: { href: string; label: string };
  title: string;
};

/** A result line under the maintenance controls. */
type Status = { text: string; type: 'danger' | 'success' };

const cardGridStyle = {
  display: 'grid',
  gap: '16px',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
} as const;
const sectionStyle = { display: 'grid', gap: '10px' } as const;
const actionsStyle = { display: 'flex', flexWrap: 'wrap', gap: '10px' } as const;
// Payload's `Card` puts its `actions` slot in an absolutely positioned overlay,
// which suits a title plus one button but not body copy: a description there
// lands on top of the title. Tool cards lay their own parts out instead.
const toolCardStyle = {
  display: 'grid',
  alignContent: 'start',
  gap: '10px',
  padding: '16px',
  background: 'var(--color-bg-secondary, transparent)',
  border: '1px solid var(--color-border, #d8d8d8)',
  borderRadius: '6px',
} as const;
const toolTitleLinkStyle = {
  color: 'var(--color-text, inherit)',
  fontSize: '15px',
  fontWeight: 600,
  textDecoration: 'underline',
  textUnderlineOffset: '2px',
} as const;
const mutedStyle = {
  margin: 0,
  color: 'var(--color-text-secondary, #6b6b6b)',
  fontSize: '13px',
  lineHeight: 1.5,
} as const;

/** Admin dashboard for the tools that work behind the public site. */
export function SiteTools() {
  const { config } = useConfig();
  const router = useRouter();
  const adminBase = config.routes.admin.replace(/\/+$/, '');
  // `null` means the switch has not been read yet; both actions stay disabled
  // until the stored value is known, so a click cannot write a guess.
  const [liveEditing, setLiveEditing] = useState<boolean | null>(null);
  const [savingLiveEditing, setSavingLiveEditing] = useState(false);
  const [busy, setBusy] = useState<'cache' | 'seed' | null>(null);
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${CORE_API}/admin/live-editing`, { cache: 'no-store', credentials: 'same-origin' })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { enabled?: boolean } | null) => {
        // A missing global or a failed read keeps editing enabled, matching
        // core's own fallback for previews.
        if (!cancelled) setLiveEditing(data?.enabled !== false);
      })
      .catch(() => {
        if (!cancelled) setLiveEditing(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateLiveEditing = useCallback(async (enabled: boolean) => {
    setSavingLiveEditing(true);
    setStatus(null);
    try {
      const response = await fetch(`${CORE_API}/admin/live-editing`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        enabled?: boolean;
        error?: string;
      };
      if (!response.ok) {
        setStatus({ text: data.error ?? 'Could not save the live editing switch.', type: 'danger' });
        return;
      }
      setLiveEditing(data.enabled !== false);
      toast.success(enabled ? 'Live editing is on.' : 'Live editing is off.');
    } catch {
      setStatus({ text: 'Network error while saving the live editing switch.', type: 'danger' });
    } finally {
      setSavingLiveEditing(false);
    }
  }, []);

  const seedSite = useCallback(async () => {
    // Seeding replaces owner-edited content, so it keeps the explicit confirm.
    if (!window.confirm(`${SEED_WARNING}\n\nContinue?`)) return;
    setBusy('seed');
    setStatus(null);
    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        ok?: boolean;
      };
      if (!response.ok || !data.ok) {
        setStatus({ text: data.error ?? 'Could not seed site content.', type: 'danger' });
        return;
      }
      setStatus({ text: data.message ?? 'Site content seeded.', type: 'success' });
      toast.success('Site content seeded.');
      router.refresh();
    } catch {
      setStatus({ text: 'Network error while running the seed.', type: 'danger' });
    } finally {
      setBusy(null);
    }
  }, [router]);

  const clearCache = useCallback(async () => {
    setBusy('cache');
    setStatus(null);
    try {
      const response = await fetch(`${CORE_API}/revalidate-all`, {
        method: 'POST',
        credentials: 'same-origin',
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        ok?: boolean;
      };
      if (!response.ok || !data.ok) {
        setStatus({ text: data.error ?? 'Cache clear failed.', type: 'danger' });
        return;
      }
      setStatus({ text: data.message ?? 'All cache cleared.', type: 'success' });
      toast.success('All cache cleared.');
      router.refresh();
    } catch {
      setStatus({ text: 'Network error while clearing the cache.', type: 'danger' });
    } finally {
      setBusy(null);
    }
  }, [router]);

  const tools: ToolCard[] = [
    {
      body: 'Read enquiries, set a status, keep internal notes and export the inbox.',
      href: `${adminBase}/collections/form-submissions`,
      secondary: { href: `${CORE_API}/forms/export`, label: 'Download inbox CSV' },
      title: 'Form submissions',
    },
    {
      body: 'Confirmed subscribers only. The public signup uses double opt-in.',
      href: `${adminBase}/collections/newsletter-subscribers`,
      secondary: { href: `${CORE_API}/newsletter/export`, label: 'Download subscribers CSV' },
      title: 'Subscribers',
    },
    {
      body: 'Send signed content events to other apps and inspect every delivery attempt.',
      href: `${adminBase}/collections/webhooks`,
      secondary: { href: `${adminBase}/collections/webhook-deliveries`, label: 'Open delivery log' },
      title: 'Webhooks',
    },
    {
      body: 'Announcement bar, section labels and SEO live in Settings. Health is a public read-only JSON report.',
      href: `${adminBase}/globals/settings`,
      secondary: { href: `${CORE_API}/health`, label: 'Open health check' },
      title: 'Settings and health',
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '28px', marginBottom: '28px' }}>
      <Banner type="default">
        One place for the features that work behind the public site, so the sidebar keeps
        only content. This page stores no content.
      </Banner>

      <section aria-label="Tools" style={cardGridStyle}>
        {tools.map((tool) => (
          <article key={tool.title} style={toolCardStyle}>
            <a href={tool.href} style={toolTitleLinkStyle}>
              {tool.title}
            </a>
            <p style={mutedStyle}>{tool.body}</p>
            {tool.secondary ? (
              <div>
                <Button el="anchor" url={tool.secondary.href} buttonStyle="secondary" size="medium">
                  {tool.secondary.label}
                </Button>
              </div>
            ) : null}
          </article>
        ))}
      </section>

      <section aria-labelledby="site-tools-live-editing" style={sectionStyle}>
        <h3 className="field-label" id="site-tools-live-editing">
          Live editing
        </h3>
        <p style={mutedStyle}>
          Controls click-to-edit in the admin live preview and on the standalone /preview page.
          When it is off, clicking text and blocks does nothing. Reload an open preview after
          changing this. The public website is unaffected.
        </p>
        <CheckboxInput
          checked={liveEditing === true}
          id="site-tools-live-editing-enabled"
          Label="Enable click-to-edit in previews"
          name="live-editing"
          onToggle={(event) => void updateLiveEditing(event.target.checked)}
          readOnly={liveEditing === null || savingLiveEditing}
        />
      </section>

      <section aria-labelledby="site-tools-maintenance" style={sectionStyle}>
        <h3 className="field-label" id="site-tools-maintenance">
          Maintenance
        </h3>
        <p style={mutedStyle}>{SEED_WARNING}</p>
        <div style={actionsStyle}>
          <Button
            buttonStyle="primary"
            disabled={busy !== null}
            loading={busy === 'seed'}
            onClick={() => void seedSite()}
            size="medium"
          >
            Seed site content
          </Button>
          <Button
            buttonStyle="secondary"
            disabled={busy !== null}
            loading={busy === 'cache'}
            onClick={() => void clearCache()}
            size="medium"
          >
            Clear all cache
          </Button>
        </div>
      </section>

      {status ? <Banner type={status.type}>{status.text}</Banner> : null}
    </div>
  );
}
