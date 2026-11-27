import type { Payload } from 'payload';
import { ACCESSIBILITY_PAGE } from '@/data/accessibility';
import { COMPANY } from '@/data/company';
import {
  HOME_PROCESS_STEPS,
  PRIVACY_SECTIONS,
  PROCESS_STAGES,
  REGION_TIERS,
  REMOTE_PRACTICES,
  SECTORS,
  TERMS_SECTIONS,
} from '@/data/pages';
import { sectionsToLexical } from './lexical';

type PageBlueprint = {
  slug: string;
  title: string;
  meta: { title: string; description: string };
  layout: any[];
};

export const PAGE_BLUEPRINTS: PageBlueprint[] = [
  { slug: 'home', title: 'Home', meta: { title: 'Tailoring & Embroidery in Charlottetown | Your Seamstress', description: 'Alterations, custom sewing and machine embroidery from a small shop on Beach Grove Road in Charlottetown, PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'Charlottetown, Prince Edward Island', title: 'Your Seamstress', highlight: 'Tailoring, alterations and embroidery, made to measure.', lead: 'A small shop on Beach Grove Road for alterations, custom sewing and machine embroidery. Every piece starts with a fitting and a clear quote.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' }, secondaryLink: { type: 'external', url: '/our-work', label: 'See selected work' }, facts: [{ text: 'Tailoring since 2016' }, { text: 'Custom and bridal work' }, { text: 'Embroidery shipped Canada-wide' }, { text: 'Local pickup in Charlottetown' }] },
      { blockType: 'content', eyebrow: 'Studio update', heading: 'Tailoring is paused. Embroidery is open.', content: sectionsToLexical([{ paragraphs: ['Tailoring and alteration appointments are paused while Sana is on maternity leave. Embroidery orders remain open, with quotes within 48 hours and delivery across Canada. Tailoring will resume as soon as appointments reopen.'] }]), columns: 'two' },
      { blockType: 'cardGrid', eyebrow: 'Services', heading: 'Tailoring and embroidery', source: 'services', limit: 3 },
      { blockType: 'cardGrid', eyebrow: 'Selected work', heading: 'Recent pieces', source: 'projects', limit: 3 },
      { blockType: 'cardGrid', eyebrow: 'How it works', heading: 'What a fitting involves', source: 'custom', cards: HOME_PROCESS_STEPS.map((step) => ({ number: step.number, title: step.title, description: step.description })) },
      { blockType: 'content', eyebrow: 'Appointments', heading: 'What to expect at a fitting.', content: sectionsToLexical([{ paragraphs: ['A fitting is a working appointment, not a counter drop-off. The shop stays quiet, the piece goes on more than once, and there is time to talk through the details without rushing.', 'For weddings, proms and other fixed dates, book one to two weeks ahead. Custom work and gowns with several fittings need more time.'] }]), columns: 'two' },
      { blockType: 'cardGrid', eyebrow: 'Customer feedback', heading: 'In their words', source: 'testimonials', limit: 3 },
      { blockType: 'cardGrid', eyebrow: 'Journal', heading: 'Notes from the shop', source: 'newsletter', limit: 3 },
      { blockType: 'cardGrid', eyebrow: 'FAQ', heading: 'Common questions', source: 'faqs', limit: 4 },
      { blockType: 'cta', eyebrow: 'Appointments', title: 'Tell us what you are bringing.', text: 'Send a photo, the date and the changes you have in mind. We will reply with a clear quote and the next available appointment.', primaryLink: { type: 'external', url: '/contact', label: 'Request an appointment' } },
    ] },
  { slug: 'about', title: 'About', meta: { title: 'About Your Seamstress | Tailoring in Charlottetown', description: 'Meet Sana and the Charlottetown shop behind Your Seamstress, with a focus on careful fitting, custom clothing and embroidery.' }, layout: [
      { blockType: 'hero', eyebrow: 'About', title: 'A tailoring practice built on precision and care.', lead: 'Sana has been tailoring since 2016 and opened the shop after moving to PEI.', facts: [{ text: 'Shop opened in 2025' }, { text: 'Charlottetown, PEI' }, { text: 'Custom and bridal work' }, { text: 'Embroidery in-house' }] },
      { blockType: 'content', eyebrow: 'Our story', heading: 'From a passion project to a full-service shop', content: sectionsToLexical([
        { paragraphs: [
          'Sana began sewing professionally in 2016. What started as a passion project grew into a full-time tailoring practice, and in 2024 she moved to Prince Edward Island.',
          'In 2025 she opened Your Seamstress on Beach Grove Road, a full-service shop built on nearly a decade of fitting, construction and embroidery experience.',
        ] },
      ]), columns: 'two' },
      { blockType: 'content', eyebrow: 'Our commitment', heading: 'What you can count on', content: sectionsToLexical([
        { bullets: [
          'One piece at a time, so every fitting gets proper attention',
          'Quality materials and professional techniques',
          'Clear quotes and honest timelines',
          'Workmanship guaranteed, with corrections made at no extra charge',
        ] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Visit us', title: 'Book a visit.', text: 'Bring the piece, or a photo of it, and we will talk through the fit, the fabric and the timeline.', primaryLink: { type: 'external', url: '/contact', label: 'Request a visit' } },
    ] },
  { slug: 'process', title: 'Our Process', meta: { title: 'Our Tailoring Process | Your Seamstress in Charlottetown', description: 'See how a fitting works at Your Seamstress, from consultation and measurements to careful construction and the final fitting.' }, layout: [
      { blockType: 'hero', eyebrow: 'Our process', title: 'From first fitting to final stitch.', lead: 'Four stages, a quote agreed up front and no surprises at pickup.' },
      { blockType: 'cardGrid', source: 'custom', cards: PROCESS_STAGES.map((item) => ({ number: item.number, title: item.title, description: item.whatHappens })) },
      { blockType: 'content', eyebrow: 'Before you arrive', heading: 'What to bring to a fitting', content: sectionsToLexical([
        { bullets: [
          'The garment, clean and ready to try on',
          'The shoes you plan to wear with it',
          'The undergarments or shapewear you will use',
          'Photos or a reference piece that shows the fit you want',
          'The date you need it by, if there is one',
        ] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Book the first fitting.', text: 'Bring the piece and the date. We will confirm the fitting plan, quote and pickup window before any work starts.', primaryLink: { type: 'external', url: '/contact', label: 'Request a fitting' } },
    ] },
  { slug: 'where-we-work', title: 'Visit', meta: { title: 'Visit the Shop | Your Seamstress in Charlottetown', description: 'Find the Your Seamstress shop in Charlottetown. Open 9 AM to 8 PM daily, by appointment only.' }, layout: [
      { blockType: 'hero', eyebrow: 'Visit us', title: 'Find us in Charlottetown.', lead: 'Open 9 AM to 8 PM daily, by appointment only.' },
      { blockType: 'cardGrid', source: 'custom', cards: REGION_TIERS.map((item) => ({ number: item.number, title: item.title, description: `${item.subtitle}: ${item.description}` })) },
      { blockType: 'cardGrid', eyebrow: 'At your appointment', heading: 'What to expect', source: 'custom', cards: REMOTE_PRACTICES.map((item) => ({ number: item.number, title: item.title, description: item.description })) },
      { blockType: 'content', eyebrow: 'Getting here', heading: 'The details', content: sectionsToLexical([
        { paragraphs: [
          `You’ll find the shop at ${COMPANY.mapAddress}. Call ${COMPANY.phone} or email ${COMPANY.email} to book, ask for directions or arrange local pickup.`,
          `Embroidery orders can be collected in Charlottetown or shipped anywhere in Canada.`,
        ] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Plan your visit.', text: 'Tell us what you are bringing and when you need it, and we will find a time that works.', primaryLink: { type: 'external', url: '/contact', label: 'Request a time' } },
    ] },
  { slug: 'testimonials', title: 'Testimonials', meta: { title: 'Client Reviews | Your Seamstress Tailoring PEI', description: 'Read reviews from Your Seamstress customers in Charlottetown and across PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'Customer reviews', title: 'What our customers say', lead: 'Reviews from customers in Charlottetown and across PEI, shown as written.', facts: [{ text: 'Customer reviews' }, { text: 'Google · Facebook · Yelp' }, { text: 'Charlottetown, PE' }] },
      { blockType: 'testimonials', eyebrow: 'Customer reviews', heading: 'In their words', limit: 12 },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'See the work in person.', text: 'Book a fitting and judge the finish for yourself.', primaryLink: { type: 'external', url: '/contact', label: 'Request a fitting' } },
    ] },
  { slug: 'services', title: 'Services', meta: { title: 'Tailoring and Embroidery Services | Your Seamstress', description: 'Tailoring, alterations, custom sewing and machine embroidery from a Charlottetown shop. Clear quotes before any work begins.' }, layout: [
      { blockType: 'hero', eyebrow: 'Services', title: 'Tailoring and embroidery, under one roof.', lead: 'From a hem to a fully custom piece, every job starts with a fitting and a quote you approve before work begins.' },
      { blockType: 'cardGrid', source: 'services', limit: 50 },
      { blockType: 'cardGrid', eyebrow: 'Perfect for', heading: 'Who we work with', source: 'custom', cards: SECTORS.map((item) => ({ number: item.number, title: item.title, description: item.description })) },
      { blockType: 'content', eyebrow: 'Not sure where to start?', heading: 'Send a photo first.', content: sectionsToLexical([
        { paragraphs: ['A photo of the piece, the label and the area that bothers you is enough to start. We will tell you whether it is a straightforward alteration, a rebuild or an embroidery job, and what the quote will cover.'] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Tell us about the piece.', text: 'Send a photo and the date you need it. We will confirm the right service, a price range and the next fitting.', primaryLink: { type: 'external', url: '/contact', label: 'Request a fitting' } },
    ] },
  { slug: 'our-work', title: 'Gallery', meta: { title: 'Our Gallery of Custom Work | Your Seamstress in PEI', description: 'Browse a gallery of custom garments, bridal alterations and embroidery projects made by Your Seamstress in Charlottetown, PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'Gallery', title: 'Pieces made to fit.', lead: 'A selection of custom garments, alterations and finishing work from the shop.' },
      { blockType: 'cardGrid', source: 'projects', limit: 50 },
      { blockType: 'cta', eyebrow: 'Your piece next', title: 'Have something in mind?', text: 'Bring a photo, a fabric or a garment that almost fits. We will take it from there.', primaryLink: { type: 'external', url: '/contact', label: 'Start a piece' } },
    ] },
  { slug: 'threads', title: 'Threads', meta: { title: 'Threads | Fitting Notes from Your Seamstress in PEI', description: 'Read Threads from Your Seamstress for practical notes on fittings, alterations, embroidery and caring for the pieces you love.' }, layout: [
      { blockType: 'hero', eyebrow: 'Threads', title: 'Notes from the shop.', lead: 'Practical guides on fittings, alterations, embroidery and caring for the pieces you love.' },
    ] },
  { slug: 'faq', title: 'FAQ', meta: { title: 'Tailoring FAQs | Your Seamstress in Charlottetown, PEI', description: 'Find answers about booking, fittings, alterations, embroidery, turnaround times and pricing at Your Seamstress in Charlottetown, PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'FAQ', title: 'Questions, answered.', lead: 'Open 9 AM to 8 PM daily, by appointment only. Booking, quotes and what to expect at your fitting.' },
      { blockType: 'cardGrid', source: 'faqs', limit: 100 },
      { blockType: 'cta', eyebrow: 'Still wondering?', title: 'Ask us directly.', text: 'Send a photo of the piece or describe what you need. We will give you a straight answer.', primaryLink: { type: 'external', url: '/contact', label: 'Contact us' } },
    ] },
  { slug: 'contact', title: 'Contact', meta: { title: 'Book a Fitting Today | Contact Your Seamstress PEI', description: 'Contact the Charlottetown shop about alterations, custom sewing or embroidery. Open 9 AM to 8 PM daily, by appointment only.' }, layout: [
      { blockType: 'hero', eyebrow: 'Contact', title: 'Book your fitting.', lead: 'Call, email or send the form. Open 9 AM to 8 PM daily, by appointment only.' },
      { blockType: 'cardGrid', eyebrow: 'Get in touch', heading: 'Contact us your way', source: 'custom', cards: [
        { title: 'Email', description: `Send your questions, photos or project details to ${COMPANY.email}.`, link: { type: 'external', url: `mailto:${COMPANY.email}` } },
        { title: 'Phone', description: `Prefer to talk? Call us at ${COMPANY.phone}.`, link: { type: 'external', url: COMPANY.phoneHref } },
        { title: 'Visit', description: 'Find us on the map below.' },
      ] },
      { blockType: 'content', eyebrow: 'Update', heading: 'Embroidery orders only, for now.', content: sectionsToLexical([{ paragraphs: ['Sana is taking care of her health and expecting a new arrival, so tailoring and alteration appointments are paused. Embroidery is still open, with quotes within 48 hours and delivery across Canada. Tailoring will return as soon as she is ready.'] }]), columns: 'two' },
      { blockType: 'form', eyebrow: 'Appointment request', heading: 'Tell us about your piece' },
      { blockType: 'cardGrid', eyebrow: 'Helpful details', heading: 'What to include in your message', source: 'custom', cards: [
        { title: 'The piece', description: 'Tell us what it is: a garment for alteration, a custom design, an embroidery order or an upholstery project.' },
        { title: 'Photos', description: 'A picture of the piece and the area that bothers you is the fastest way to start.' },
        { title: 'The date', description: 'Tell us when you need it. For weddings, proms and events, include the date so we can plan the fittings.' },
      ] },
      { blockType: 'content', eyebrow: 'Next steps', heading: 'What happens after you reach out', content: sectionsToLexical([
        { paragraphs: ['If a fitting is needed, we will book a time and confirm the quote before work starts.', 'Embroidery orders receive a detailed quote within 48 hours, including digitizing and delivery options.'] },
      ]) },
    ] },
  { slug: 'privacy', title: 'Privacy Policy', meta: { title: 'Privacy Policy | Your Seamstress in Charlottetown, PEI', description: 'Learn how Your Seamstress collects, uses and protects personal information when you visit the website, book a fitting or place an order.' }, layout: [{ blockType: 'hero', eyebrow: 'Legal', title: 'Privacy Policy', lead: 'How personal information is handled at Your Seamstress.' }, { blockType: 'legal', sections: PRIVACY_SECTIONS.map((section) => ({ heading: section.heading, paragraphs: (section.paragraphs || []).map((text) => ({ text })), bullets: (section.bullets || []).map((text) => ({ text })) })) }] },
  { slug: 'terms', title: 'Terms of Service', meta: { title: 'Terms of Service | Your Seamstress Tailoring in PEI', description: 'Read the terms for using the Your Seamstress website and shop services, including quotes, appointments, payment and cancellations.' }, layout: [{ blockType: 'hero', eyebrow: 'Legal', title: 'Terms of Service', lead: 'Terms for using this website and our services.' }, { blockType: 'legal', sections: TERMS_SECTIONS.map((section) => ({ heading: section.heading, paragraphs: (section.paragraphs || []).map((text) => ({ text })), bullets: (section.bullets || []).map((text) => ({ text })) })) }] },
  { slug: 'accessibility', title: 'Accessibility', meta: { title: ACCESSIBILITY_PAGE.metaTitle, description: ACCESSIBILITY_PAGE.metaDescription }, layout: [
      { blockType: 'hero', eyebrow: 'Accessibility', title: 'A website everyone can use.', lead: ACCESSIBILITY_PAGE.lead },
      { blockType: 'accessibility',
        commitmentLabel: ACCESSIBILITY_PAGE.commitment.label,
        commitmentHeading: ACCESSIBILITY_PAGE.commitment.heading,
        commitment: sectionsToLexical([{ paragraphs: [...ACCESSIBILITY_PAGE.commitment.paragraphs] }]),
        featuresLabel: ACCESSIBILITY_PAGE.features.label,
        featuresHeading: ACCESSIBILITY_PAGE.features.heading,
        features: ACCESSIBILITY_PAGE.features.items.map((text) => ({ text })),
        limitationsLabel: ACCESSIBILITY_PAGE.limitations.label,
        limitationsHeading: ACCESSIBILITY_PAGE.limitations.heading,
        limitations: ACCESSIBILITY_PAGE.limitations.items.map((text) => ({ text })),
        feedbackLabel: ACCESSIBILITY_PAGE.feedback.label,
        feedbackHeading: ACCESSIBILITY_PAGE.feedback.heading,
        feedback: ACCESSIBILITY_PAGE.feedback.body,
        reviewedLabel: ACCESSIBILITY_PAGE.reviewed.label,
        reviewedDate: ACCESSIBILITY_PAGE.reviewed.date,
        reviewedNote: ACCESSIBILITY_PAGE.reviewed.note,
      },
    ] },
  ];

export const PAGE_COUNT = PAGE_BLUEPRINTS.length;

export async function seedPages(
  payload: Payload,
  contactFormId: string | number | null,
): Promise<number> {
  let count = 0;

  for (const page of PAGE_BLUEPRINTS) {
    const layout = page.layout.map((block: any) =>
      block.blockType === 'form' && contactFormId ? { ...block, form: contactFormId } : block,
    );
    await payload.create({ collection: 'pages', data: { ...page, layout, _status: 'published' }, overrideAccess: true });
    count += 1;
  }

  return count;
}
