import type { Payload } from 'payload';
import { COMPANY } from '@/data/company';
import {
  ABOUT_VALUES,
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
  { slug: 'home', title: 'Home', meta: { title: 'Tailoring and Embroidery in Charlottetown | Your Seamstress', description: 'Tailoring, alterations and custom embroidery in Charlottetown, PEI. Eight years of experience, by appointment only, with Canada-wide delivery.' }, layout: [
      { blockType: 'hero', eyebrow: 'Tailoring & embroidery · Charlottetown, PEI', title: 'Your Seamstress', highlight: 'Your Vision, Our Artistry', lead: 'Professional alterations, custom clothing and machine embroidery from a workroom on Beach Grove Road. Eight years of experience, fitted by appointment only.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' }, secondaryLink: { type: 'external', url: '/our-work', label: 'View our work' }, facts: [{ text: '8+ years of experience' }, { text: '100+ happy customers' }, { text: '5.0 average rating' }, { text: 'Embroidery shipped Canada-wide' }] },
      { blockType: 'content', eyebrow: 'Update', heading: 'Embroidery orders only, for now.', content: sectionsToLexical([{ paragraphs: ['Sana is taking care of her health and expecting a new arrival, so tailoring and alteration appointments are paused. Embroidery remains open, with quotes within 48 hours and Canada-wide delivery. Tailoring will be back soon.'] }]), columns: 'two' },
      { blockType: 'cardGrid', eyebrow: '01 / Services', heading: 'Our expertise', source: 'services', limit: 3 },
      { blockType: 'cardGrid', eyebrow: '02 / Gallery', heading: 'Recent pieces', source: 'projects', limit: 3 },
      { blockType: 'cardGrid', eyebrow: '03 / How it works', heading: 'Four steps to a perfect fit', source: 'custom', cards: HOME_PROCESS_STEPS.map((step) => ({ number: step.number, title: step.title, description: step.description })) },
      { blockType: 'content', eyebrow: 'By appointment', heading: 'Your time, set aside.', content: sectionsToLexical([{ paragraphs: ['We work by appointment only, 9 AM to 8 PM daily. That means a fitting gets a proper time slot, with room to try the piece on more than once and talk through the details without rushing.', 'Book one to two weeks ahead for special occasions. For custom work or a gown with several fittings, earlier is better; it leaves room for a calm final check before the date.'] }]), columns: 'two' },
      { blockType: 'cardGrid', eyebrow: 'What customers say', heading: 'In their words', source: 'testimonials', limit: 3 },
      { blockType: 'cardGrid', eyebrow: '04 / Threads', heading: 'Notes from the workroom', source: 'newsletter', limit: 3 },
      { blockType: 'cardGrid', eyebrow: 'FAQ', heading: 'Quick answers', source: 'faqs', limit: 4 },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Ready for your perfect fit?', text: 'Tell us about the piece, the date and how you want it to fit. We will reply with the next available appointment.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'about', title: 'About', meta: { title: 'About Your Seamstress | Tailoring in Charlottetown', description: 'Meet Sana and the workroom behind Your Seamstress, offering careful tailoring, custom clothing and embroidery in Charlottetown, PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'About', title: 'A tailoring practice built on precision and care.', lead: 'Founded in 2016, Your Seamstress brings eight years of tailoring and embroidery experience to Charlottetown.', facts: [{ text: '8+ years of experience' }, { text: '100+ happy customers' }, { text: '5.0 average rating' }, { text: '500+ projects completed' }] },
      { blockType: 'content', eyebrow: 'Our story', heading: 'From a passion project to a full-service workroom', content: sectionsToLexical([
        { paragraphs: [
          'Your Seamstress began in 2016 with a simple goal: exceptional tailoring and embroidery, with the attention to detail that off-the-rack clothing rarely gets. What started as a passion project grew into a trusted business serving customers across Prince Edward Island and beyond.',
          'Sana spent years honing her skills and building relationships with clients before moving to PEI in 2024. In 2025 she opened Your Seamstress, a full-service tailoring and embroidery workroom built on nearly a decade of experience.',
        ] },
        { paragraphs: [
          'Every customer receives individual attention. That is why we work by appointment: it gives each piece the time it needs for a proper consultation, fitting and finish.',
        ] },
      ]), columns: 'two' },
      { blockType: 'content', eyebrow: 'Our commitment', heading: 'What you can count on', content: sectionsToLexical([
        { bullets: [
          'Appointment-only service, so every fitting gets proper time',
          'Quality materials and professional techniques',
          'Clear quotes and honest timelines',
          'Workmanship guaranteed, with corrections made at no extra charge',
        ] },
      ]), columns: 'two' },
      { blockType: 'cardGrid', eyebrow: 'Our values', heading: 'What guides the work', source: 'custom', cards: ABOUT_VALUES.map((item) => ({ number: item.number, title: item.title, description: item.description })) },
      { blockType: 'content', eyebrow: 'Our philosophy', heading: 'Every piece tells a story', content: sectionsToLexical([
        { paragraphs: [
          'A wedding dress that needs the perfect fit, a uniform that represents a team, or a favourite garment that needs careful repair: each one gets the same respect and attention.',
          'Your vision becomes our mission, and your satisfaction is our success.',
        ] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Visit us', title: 'Let’s talk about your piece.', text: 'Book a consultation and we will talk through the fit, the fabric and the timeline.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'process', title: 'Our Process', meta: { title: 'Our Tailoring Process | Your Seamstress in Charlottetown', description: 'See how a fitting works at Your Seamstress, from consultation and measurements to careful construction and the final fitting.' }, layout: [
      { blockType: 'hero', eyebrow: 'Our process', title: 'From first fitting to final stitch.', lead: 'Four clear stages, a clear quote agreed up front and no surprises at pickup.' },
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
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Start with a consultation.', text: 'Every service begins with a conversation about the piece, the fit and the timeline.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'where-we-work', title: 'Visit', meta: { title: 'Visit the Workroom | Your Seamstress in Charlottetown', description: 'Find the Your Seamstress workroom on Beach Grove Road in Charlottetown. Open 9 AM to 8 PM daily by appointment only.' }, layout: [
      { blockType: 'hero', eyebrow: 'Visit us', title: 'Find us on Beach Grove Road.', lead: `${COMPANY.mapAddress}. By appointment only, 9 AM to 8 PM daily.` },
      { blockType: 'cardGrid', source: 'custom', cards: REGION_TIERS.map((item) => ({ number: item.number, title: item.title, description: `${item.subtitle}: ${item.description}` })) },
      { blockType: 'cardGrid', eyebrow: 'At your appointment', heading: 'What to expect', source: 'custom', cards: REMOTE_PRACTICES.map((item) => ({ number: item.number, title: item.title, description: item.description })) },
      { blockType: 'content', eyebrow: 'Getting here', heading: 'The details', content: sectionsToLexical([
        { paragraphs: [
          `You’ll find us at ${COMPANY.mapAddress}. Appointments run from 9 AM to 8 PM daily, and the door is by appointment only.`,
          `Call ${COMPANY.phone} or email ${COMPANY.email} to book. Local pickup and delivery can be arranged for the Charlottetown area, and embroidery orders can be shipped anywhere in Canada.`,
        ] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Plan your visit.', text: 'Tell us what you are bringing and when you need it, and we will find a time that works.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'testimonials', title: 'Testimonials', meta: { title: 'Real Client Reviews | Your Seamstress Tailoring PEI', description: 'Read customer reviews of Your Seamstress, with a 5.0 average across Google, Yelp and Facebook from clients across Charlottetown and PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'Customer reviews', title: 'What our customers say', lead: 'A 5.0 average across Google, Yelp and Facebook, from customers across Charlottetown and PEI.', facts: [{ text: '5.0 average rating' }, { text: '100+ happy customers' }, { text: '8+ years of experience' }] },
      { blockType: 'testimonials', eyebrow: 'In their words', heading: 'Real reviews, real fittings', limit: 12 },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Ready to join our customers?', text: 'Book an appointment and see the difference a proper fit makes.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'services', title: 'Services', meta: { title: 'Tailoring and Embroidery Services | Your Seamstress', description: 'Explore tailoring, alterations, custom sewing and machine embroidery at Your Seamstress in Charlottetown, PEI. All services are by appointment.' }, layout: [
      { blockType: 'hero', eyebrow: 'Services', title: 'Tailoring and embroidery, under one roof.', lead: 'Alterations, special-occasion tailoring, custom clothing and machine embroidery, all by appointment.' },
      { blockType: 'cardGrid', source: 'services', limit: 50 },
      { blockType: 'cardGrid', eyebrow: 'Perfect for', heading: 'Who we work with', source: 'custom', cards: SECTORS.map((item) => ({ number: item.number, title: item.title, description: item.description })) },
      { blockType: 'content', eyebrow: 'Not sure where to start?', heading: 'Tell us about the piece.', content: sectionsToLexical([
        { paragraphs: ['Send a photo or describe what you have in mind. We will tell you whether it is a tailoring or embroidery job, what the quote will cover and how long it will take.'] },
      ]), columns: 'two' },
      { blockType: 'cta', eyebrow: 'Book a fitting', title: 'Start with a consultation.', text: 'Every service begins with a conversation about the piece, the fit and the timeline.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'our-work', title: 'Gallery', meta: { title: 'Our Gallery of Custom Work | Your Seamstress in PEI', description: 'Browse a gallery of custom garments, bridal alterations and embroidery projects made by Your Seamstress in Charlottetown, PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'Gallery', title: 'Pieces made to fit.', lead: 'A selection of custom garments, alterations and finishing work from the workroom.' },
      { blockType: 'cardGrid', source: 'projects', limit: 50 },
      { blockType: 'cta', eyebrow: 'Your piece next', title: 'Have something in mind?', text: 'Bring a photo, a fabric or a garment that almost fits. We will take it from there.', primaryLink: { type: 'external', url: '/contact', label: 'Book an appointment' } },
    ] },
  { slug: 'threads', title: 'Threads', meta: { title: 'Threads | Fitting Notes from Your Seamstress in PEI', description: 'Read Threads from Your Seamstress for practical notes on fittings, alterations, embroidery and caring for the pieces you love.' }, layout: [
      { blockType: 'hero', eyebrow: 'Threads', title: 'Notes from the workroom.', lead: 'Practical guides on fittings, alterations, embroidery and caring for the pieces you love.' },
    ] },
  { slug: 'faq', title: 'FAQ', meta: { title: 'Tailoring FAQs | Your Seamstress in Charlottetown, PEI', description: 'Find answers about booking, fittings, alterations, embroidery, turnaround times and pricing at Your Seamstress in Charlottetown, PEI.' }, layout: [
      { blockType: 'hero', eyebrow: 'FAQ', title: 'Questions, answered.', lead: 'Hours, booking, quotes and what to expect at your fitting.' },
      { blockType: 'cardGrid', source: 'faqs', limit: 100 },
      { blockType: 'cta', eyebrow: 'Still wondering?', title: 'Ask us directly.', text: 'Send a photo of the piece or describe what you need. We will give you a straight answer.', primaryLink: { type: 'external', url: '/contact', label: 'Contact us' } },
    ] },
  { slug: 'contact', title: 'Contact', meta: { title: 'Book a Fitting Today | Contact Your Seamstress PEI', description: 'Book a fitting or ask about alterations, custom sewing or embroidery at Your Seamstress in Charlottetown, PEI. We reply within one business day.' }, layout: [
      { blockType: 'hero', eyebrow: 'Contact', title: 'Book your fitting.', lead: 'Call, email or send a message. Appointments are available 9 AM to 8 PM daily.' },
      { blockType: 'content', eyebrow: 'Update', heading: 'Embroidery orders only, for now.', content: sectionsToLexical([{ paragraphs: ['Tailoring and alteration appointments are paused while Sana takes care of her health and prepares for a new arrival. Embroidery orders are open, with quotes within 48 hours and Canada-wide delivery.'] }]), columns: 'two' },
      { blockType: 'cardGrid', eyebrow: 'Get in touch', heading: 'Contact us your way', source: 'custom', cards: [
        { title: 'Email', description: `Send your questions, photos or project details to ${COMPANY.email}.`, link: { type: 'external', url: `mailto:${COMPANY.email}` } },
        { title: 'Phone', description: `Prefer to talk? Call us at ${COMPANY.phone}.`, link: { type: 'external', url: COMPANY.phoneHref } },
        { title: 'Visit', description: `${COMPANY.mapAddress}. By appointment only, 9 AM to 8 PM daily.` },
      ] },
      { blockType: 'form', eyebrow: 'Appointment request', heading: 'Tell us about your piece' },
      { blockType: 'cardGrid', eyebrow: 'Helpful details', heading: 'What to include in your message', source: 'custom', cards: [
        { title: 'The piece', description: 'Tell us what it is: a garment for alteration, a custom design, an embroidery order or an upholstery project.' },
        { title: 'The fit or design', description: 'Describe what you want changed or made. Photos, inspiration and measurements are welcome, but not required.' },
        { title: 'The date', description: 'Tell us when you need it. For weddings, proms and events, include the date so we can plan the fittings.' },
      ] },
      { blockType: 'content', eyebrow: 'Next steps', heading: 'What happens after you reach out', content: sectionsToLexical([
        { paragraphs: ['We will reply within one business day to confirm availability and answer any questions. If a fitting is needed, we will book a time and give you a clear quote before work starts.', 'Embroidery orders receive a detailed quote within 48 hours, including the digitizing fee and delivery options.'] },
      ]) },
    ] },
  { slug: 'privacy', title: 'Privacy Policy', meta: { title: 'Privacy Policy | Your Seamstress in Charlottetown, PEI', description: 'Learn how Your Seamstress collects, uses and protects personal information when you visit the website, book a fitting or place an order.' }, layout: [{ blockType: 'hero', eyebrow: 'Legal', title: 'Privacy Policy', lead: 'How personal information is handled at Your Seamstress.' }, { blockType: 'legal', sections: PRIVACY_SECTIONS.map((section) => ({ heading: section.heading, paragraphs: (section.paragraphs || []).map((text) => ({ text })), bullets: (section.bullets || []).map((text) => ({ text })) })) }] },
  { slug: 'terms', title: 'Terms of Service', meta: { title: 'Terms of Service | Your Seamstress Tailoring in PEI', description: 'Read the terms for using the Your Seamstress website and workroom services, including quotes, appointments, payment and cancellations.' }, layout: [{ blockType: 'hero', eyebrow: 'Legal', title: 'Terms of Service', lead: 'Terms for using this website and our services.' }, { blockType: 'legal', sections: TERMS_SECTIONS.map((section) => ({ heading: section.heading, paragraphs: (section.paragraphs || []).map((text) => ({ text })), bullets: (section.bullets || []).map((text) => ({ text })) })) }] },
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
