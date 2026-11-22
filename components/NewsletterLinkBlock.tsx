import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface NewsletterLinkBlockProps {
  label: string;
  href: string;
  style?: 'button' | 'link' | string | null;
  newTab?: boolean | null;
}

export function NewsletterLinkBlock({ label, href, style, newTab }: NewsletterLinkBlockProps) {
  const target = newTab ? '_blank' : undefined;
  const rel = newTab ? 'noopener noreferrer' : undefined;

  if (style === 'link') {
    return (
      <Link
        href={href}
        target={target}
        rel={rel}
        className="font-medium text-primary-strong underline underline-offset-2 hover:no-underline"
      >
        {label}
      </Link>
    );
  }

  return (
    <div className="my-4">
      <Button asChild>
        <Link href={href} target={target} rel={rel}>
          {label}
        </Link>
      </Button>
    </div>
  );
}
