/** Contact page section rendering an interactive MapLibre map and external map links. */
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { mapLinkUrl, resolveMapLocation } from '@your-web-page/yourweb-core/lib/maps/map';
import { ContactMapCanvas } from '@/components/maps/ContactMapCanvas';

/** Props for the {@link ContactMap} component. */
interface ContactMapProps {
  brand?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
  googleMapsLabel?: string | null;
  appleMapsUrl?: string | null;
  appleMapsLabel?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
}

/**
 * Interactive OpenFreeMap built with MapLibre. Page editors place it with the
 * Map block. The address, pin and map links all come from that block, so the
 * address field can call the shared address macro without a Settings copy.
 */
export function ContactMap({
  brand,
  address,
  latitude,
  longitude,
  googleMapsUrl,
  googleMapsLabel,
  appleMapsUrl,
  appleMapsLabel,
  eyebrow,
  heading,
}: ContactMapProps) {
  const query = address?.trim();
  const location = resolveMapLocation({ latitude, longitude });
  if (!query || !location) return null;
  const googleUrl = mapLinkUrl(googleMapsUrl);
  const appleUrl = mapLinkUrl(appleMapsUrl);
  const googleLabel = googleMapsLabel?.trim();
  const appleLabel = appleMapsLabel?.trim();

  return (
    <section id="map" className="theme-band-deep relative scroll-mt-24 overflow-x-clip border-b border-border py-8 md:py-10 lg:py-14">
      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          {(eyebrow || heading) && (
            <div>
              {eyebrow ? <span className="font-mono text-label font-medium uppercase leading-5 tracking-[0.14em]">{eyebrow}</span> : null}
              {heading ? <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]">{heading}</h2> : null}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <p className="max-w-[38ch] text-copy leading-relaxed text-muted-foreground">{query}</p>
            {(googleUrl || appleUrl) && (
              <div className="flex flex-wrap gap-2">
                {googleUrl && googleLabel ? (
                  <Button asChild variant="outline" size="sm">
                    <a href={googleUrl} target="_blank" rel="noopener noreferrer">
                      {googleLabel}
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
                {appleUrl && appleLabel ? (
                  <Button asChild variant="outline" size="sm">
                    <a href={appleUrl} target="_blank" rel="noopener noreferrer">
                      {appleLabel}
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        </div>
        <Card className="relative aspect-[16/10] w-full gap-0 overflow-hidden py-0 sm:aspect-[21/9]">
          <ContactMapCanvas
            address={query}
            brand={brand}
            latitude={location.latitude}
            longitude={location.longitude}
          />
        </Card>
      </div>
    </section>
  );
}
