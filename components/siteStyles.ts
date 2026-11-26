export const siteCardClass =
  'min-w-0 rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-xs ring-0 transition-[color,background-color,border-color,box-shadow] duration-200 ease-out';

/** Subtle response for cards that are informational rather than links. */
export const siteCardHoverClass = 'hover:border-primary/45 hover:shadow-sm';

/** Stronger response for cards whose whole surface is a link. */
export const siteCardLiftClass =
  'group-hover:border-primary/60 group-hover:bg-card group-hover:shadow-md';
