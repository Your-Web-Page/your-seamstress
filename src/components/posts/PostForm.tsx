'use client';

/** Module for post form (components/posts/PostForm.tsx). */

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

/** Newsletter subscription form for receiving new posts via email. */
export function PostForm({
  label = 'Posts',
  singularLabel = 'post',
}: {
  label?: string;
  singularLabel?: string;
}) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/core/posts/subscribe', {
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
          <CardTitle>Subscribe to {label}</CardTitle>
          <CardDescription className="mt-2 text-base leading-relaxed">
            Get each new {singularLabel.toLowerCase()} in your inbox. Unsubscribe at any
            time.
          </CardDescription>
          <FieldGroup className="mt-5">
            <Field>
              <FieldLabel htmlFor="post-email">Email address</FieldLabel>
              <div className="flex flex-wrap gap-3">
                <Input
                  id="post-email"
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
