'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function ThreadForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/threads/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      });
      const result = await response.json();
      setMessage(result.message || 'Something went wrong. Please try again.');
      if (response.ok) setEmail('');
    } catch {
      setMessage('Unable to subscribe right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mb-12 max-w-xl gap-0 py-0">
      <form onSubmit={subscribe}>
        <CardContent className="p-6 sm:p-8">
          <CardTitle>Subscribe to Threads</CardTitle>
          <CardDescription className="mt-2 text-base leading-relaxed">
            Get each new issue in your inbox. Unsubscribe at any time.
          </CardDescription>
          <FieldGroup className="mt-5">
            <Field>
              <FieldLabel htmlFor="thread-email">Email address</FieldLabel>
              <div className="flex flex-wrap gap-3">
                <Input
                  id="thread-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-w-0 flex-1"
                />
                <Button type="submit" variant="outline" disabled={loading}>
                  {loading ? 'Subscribing…' : 'Subscribe'}
                </Button>
              </div>
            </Field>
          </FieldGroup>
          <p aria-live="polite" className="mt-3 text-copy">{message}</p>
        </CardContent>
      </form>
    </Card>
  );
}
