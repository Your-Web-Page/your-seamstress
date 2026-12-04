'use client';

/** Compact newsletter double opt-in form for the site footer. */
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

/** Footer signup form. The API records consent and sends the confirmation email. */
export function NewsletterForm({ title = 'Newsletter' }: { title?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [message, setMessage] = useState('');
  const honeypot = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'submitting') return;
    const address = email.trim();
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address)) {
      setState('error');
      setMessage('Enter a valid email address.');
      return;
    }

    setState('submitting');
    setMessage('');
    try {
      const response = await fetch('/api/core/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: address,
          source: 'footer',
          website: honeypot.current?.value ?? '',
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;
      if (!response.ok) throw new Error(result?.error || 'Could not join the list.');
      setState('success');
      setMessage(result?.message || 'Check your inbox for a confirmation link.');
      setEmail('');
    } catch (error) {
      setState('error');
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Could not join the list. Please try again.',
      );
    }
  }

  return (
    <div className="w-full max-w-[34ch] border-t border-border/60 pt-5">
      <p className="m-0 font-mono text-label font-bold uppercase tracking-[0.12em] text-foreground">
        {title}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        A note when there is something worth sharing.
      </p>
      {state === 'success' ? (
        <p className="mt-3 text-sm leading-relaxed text-foreground" role="status">
          {message}
        </p>
      ) : (
        <form className="mt-3 grid gap-2" noValidate onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="newsletter-email">
            Email address
          </label>
          <div className="flex min-w-0 gap-2">
            <Input
              id="newsletter-email"
              aria-describedby="newsletter-consent"
              aria-invalid={state === 'error' || undefined}
              autoComplete="email"
              className="h-10 min-w-0 flex-1 bg-background/70 text-base md:text-sm"
              disabled={state === 'submitting'}
              name="email"
              onChange={(event) => {
                setEmail(event.target.value);
                if (state === 'error') {
                  setState('idle');
                  setMessage('');
                }
              }}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
            <input
              ref={honeypot}
              aria-hidden="true"
              autoComplete="off"
              className="hidden"
              name="website"
              tabIndex={-1}
              type="text"
            />
            <Button className="h-10 shrink-0 px-4" disabled={state === 'submitting'} type="submit">
              {state === 'submitting' ? 'Joining…' : 'Join'}
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground" id="newsletter-consent">
            We will email you a confirmation link. Unsubscribe at any time.
          </p>
          {state === 'error' && message ? (
            <p className="text-sm text-destructive" role="alert">
              {message}
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}