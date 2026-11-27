import type { Payload } from 'payload';
import {
  seedFaqs,
  seedThreadCategories,
  seedThreads,
  seedProjects,
  seedServices,
  seedTestimonialSources,
  seedTestimonials,
} from './collections';
import { seedForms } from './forms';
import { seedNavigationAndFooter, seedSettings } from './globals';
import { seedPages } from './pages';
import type { SeedReport } from './types';
import { wipeSearchIndex, wipeSeedCollections } from './wipe';

export class PayloadSeeder {
  private readonly report: SeedReport = {
    services: 0,
    projects: 0,
    newsletterCategories: 0,
    newsletter: 0,
    faqs: 0,
    testimonials: 0,
    pages: 0,
    forms: 0,
    seededAt: new Date().toISOString(),
  };

  constructor(
    private readonly payload: Payload,
    private readonly authorId: string,
  ) {}

  async run(): Promise<SeedReport> {
    await wipeSeedCollections(this.payload);
    await wipeSearchIndex(this.payload);

    await seedSettings(this.payload);
    const forms = await seedForms(this.payload);
    this.report.forms = forms.count;

    this.report.pages = await seedPages(this.payload, forms.contactFormId);
    this.report.services = await seedServices(this.payload);
    this.report.projects = await seedProjects(this.payload);
    const categories = await seedThreadCategories(this.payload);
    this.report.newsletterCategories = categories.count;
    this.report.newsletter = await seedThreads(this.payload, this.authorId, categories.ids);
    this.report.faqs = await seedFaqs(this.payload);
    const testimonialSources = await seedTestimonialSources(this.payload);
    this.report.testimonials = await seedTestimonials(this.payload, testimonialSources);

    await seedNavigationAndFooter(this.payload);

    return this.report;
  }
}

export function seedAllPayloadData(payload: Payload, authorId: string): Promise<SeedReport> {
  return new PayloadSeeder(payload, authorId).run();
}
