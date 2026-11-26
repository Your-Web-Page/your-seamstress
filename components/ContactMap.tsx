import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { appleMapsUrl, googleMapsUrl } from '@/lib/map';
import { ContactMapCanvas } from './ContactMapCanvas';

interface ContactMapProps {
  address?: string | null;
}

/**
 * Interactive OpenFreeMap built with MapLibre. The address comes from
 * Settings → Map, while the workroom pin is configured in lib/map.ts.
 */
export function ContactMap({ address }: ContactMapProps) {
  const query = address?.trim();
  if (!query) return null;

  return (
    <section className="theme-band-deep relative overflow-x-clip border-b border-border py-8 md:py-10 lg:py-14">
      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-medium uppercase leading-5 tracking-[0.14em]">Find us</span>
            <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]">
              Come by the workroom
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="max-w-[38ch] text-sm leading-relaxed text-muted-foreground">{query}</p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={googleMapsUrl()} target="_blank" rel="noopener noreferrer">
                  Open in Google Maps
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a href={appleMapsUrl()} target="_blank" rel="noopener noreferrer">
                  Open in Apple Maps
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] border border-border bg-muted sm:aspect-[21/9]">
          <ContactMapCanvas address={query} />
        </div>
      </div>
    </section>
  );
}
