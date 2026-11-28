/** Seed-only copy can mix plain text with explicit macro references. */
export type SeedTextPart = string | { macro: string };
export type SeedText = string | SeedTextPart[];

export interface SeedReport {
  services: number;
  projects: number;
  newsletterCategories: number;
  newsletter: number;
  faqs: number;
  testimonials: number;
  macros: number;
  pages: number;
  forms: number;
  seededAt: string;
}

export interface SeedStatus {
  counts: {
    services: number;
    projects: number;
    newsletterCategories: number;
    newsletter: number;
    faqs: number;
    testimonials: number;
    macros: number;
    pages: number;
    forms: number;
  };
  totals: {
    services: number;
    projects: number;
    newsletterCategories: number;
    newsletter: number;
    faqs: number;
    testimonials: number;
    macros: number;
    pages: number;
    forms: number;
  };
}
