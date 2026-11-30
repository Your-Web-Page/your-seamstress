/** Contact page section displaying nearby parking locations alongside a fixed map. */
import { ExternalLink, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ParkingMapCanvas } from '@/components/maps/ParkingMapCanvas';
import { appleMapsPointUrl, googleMapsPointUrl, type ParkingLocation } from '@your-web-page/yourweb-core/lib/maps/map';

/** Props for the {@link ParkingSection} component. */
interface ParkingSectionProps {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  locations: ParkingLocation[];
  draft?: boolean;
}

/** Contact page section displaying nearby parking locations alongside a static map. */
export function ParkingSection({
  eyebrow,
  heading,
  intro,
  locations,
  draft = false,
}: ParkingSectionProps) {
  if (locations.length === 0 && !draft) return null;

  return (
    <section
      id="parking"
      aria-labelledby={heading ? 'parking-heading' : undefined}
      className="theme-band-rose relative scroll-mt-24 overflow-x-clip border-b border-border py-10 md:py-14 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
        {eyebrow || heading || intro ? (
          <div className="mb-8 max-w-[68ch]">
            {eyebrow ? (
              <span className="font-mono text-label font-medium uppercase leading-5 tracking-[0.14em]">
                {eyebrow}
              </span>
            ) : null}
            {heading ? (
              <h2
                id="parking-heading"
                className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]"
              >
                {heading}
              </h2>
            ) : null}
            {intro ? (
              <p className="mt-4 whitespace-pre-line text-copy leading-relaxed text-muted-foreground">
                {intro}
              </p>
            ) : null}
          </div>
        ) : null}

        {locations.length === 0 ? (
          <div className="grid min-h-56 place-items-center rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
            <div>
              <MapPin aria-hidden="true" className="mx-auto size-6 text-primary-strong" />
              <p className="mt-3 font-medium">No parking locations yet</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Add a parking location in the Pages editor to show directions and map links.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="grid content-start gap-2">
              <Card className="relative aspect-[4/3] w-full gap-0 overflow-hidden py-0 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[540px]">
                <ParkingMapCanvas locations={locations} />
              </Card>
              <p className="text-xs leading-relaxed text-muted-foreground">
                This map is fixed in place. Map data © OpenStreetMap contributors.
              </p>
            </div>

            <div className="grid content-start gap-5">
              <ol className="grid gap-3">
                {locations.map((location, index) => (
                  <li key={location.id || `${location.latitude},${location.longitude},${location.name}`}>
                    <Card className="gap-0 py-0">
                      <CardContent className="flex gap-3 p-4">
                        <span
                          aria-hidden="true"
                          className="grid size-7 shrink-0 place-items-center rounded-full bg-primary font-mono text-xs font-semibold text-primary-foreground"
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-heading text-lg font-semibold leading-tight">
                            {location.name}
                          </h3>
                          {location.note ? (
                            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                              {location.note}
                            </p>
                          ) : null}
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                            <a
                              aria-label={`Open ${location.name} in Google Maps`}
                              className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4"
                              href={googleMapsPointUrl(location)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Open in Google Maps
                              <ExternalLink aria-hidden="true" size={12} />
                            </a>
                            <a
                              aria-label={`Open ${location.name} in Apple Maps`}
                              className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4"
                              href={appleMapsPointUrl(location)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Open in Apple Maps
                              <ExternalLink aria-hidden="true" size={12} />
                            </a>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
