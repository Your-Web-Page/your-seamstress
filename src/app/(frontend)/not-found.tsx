/** Module for not found (app/(frontend)/not-found.tsx). */
import Link from 'next/link';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Reveal } from '@/components/layout/Reveal';

/** metadata. */
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

/** NotFound. */
export default function NotFound() {
  return (
    <section className="border-b border-border/50 bg-muted/10">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-[clamp(40px,7vw,96px)] sm:px-6 lg:px-11">
        <Reveal>
          <Card className="mx-auto w-full max-w-3xl">
            <CardContent className="flex flex-col items-start gap-5 sm:p-10">
              <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Page not found' }]} />
              <p className="m-0 font-mono text-label font-semibold uppercase leading-5 tracking-[0.1em] text-primary-strong">Error 404</p>
              <h1 className="m-0 font-heading text-[clamp(5rem,22vw,10rem)] font-medium leading-[0.9] tracking-tight">404</h1>
              <CardDescription className="max-w-[62ch] text-base leading-relaxed">We could not find that page. It may have moved, or the address may be mistyped.</CardDescription>
              <div className="mt-2 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/">Back to home</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/contact">Contact us</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
