interface ContactMapProps {
  address?: string | null;
}

/**
 * Google Maps embed built from the address stored in Settings → Map. Using the
 * `output=embed` query means no API key or per-site configuration is needed;
 * an editor can paste a street address or a place name in the CMS.
 */
export function ContactMap({ address }: ContactMapProps) {
  const query = address?.trim();
  if (!query) return null;

  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;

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
          <p className="max-w-[38ch] text-sm leading-relaxed text-muted-foreground">{query}</p>
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] border border-border bg-muted sm:aspect-[21/9]">
          <iframe
            src={src}
            title={`Map of ${query}`}
            className="absolute inset-0 size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
