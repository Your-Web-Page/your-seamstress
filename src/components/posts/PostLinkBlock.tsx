/** Module for post link block (components/posts/PostLinkBlock.tsx). */
import Link from 'next/link';
import { TextLink } from '@/components/content/TextLink';
import { Button } from '@/components/ui/button';

/** PostLinkBlockProps interface. */
interface PostLinkBlockProps {
  label: string;
  href: string;
  style?: 'button' | 'link' | string | null;
  newTab?: boolean | null;
}

/** Renders a CMS-authored Lexical link block as either a button or inline text link. */
export function PostLinkBlock({ label, href, style, newTab }: PostLinkBlockProps) {
  const target = newTab ? '_blank' : undefined;
  const rel = newTab ? 'noopener noreferrer' : undefined;

  if (style === 'link') {
    return (
      <TextLink href={href} newTab={Boolean(newTab)}>
        {label}
      </TextLink>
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
