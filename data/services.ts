export interface ServiceStep {
  title: string;
  description: string;
}

export interface Service {
  slug: string;
  title: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  overview: string[];
  included: string[];
  forWho: string[];
  steps: ServiceStep[];
  content?: ServiceContentSection[];
}

export interface ServiceContentSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const SERVICES: Service[] = [
  {
    slug: 'tailoring',
    title: 'Tailoring & Alterations',
    metaTitle: 'Tailoring and Alterations in Charlottetown | Your Seamstress',
    short:
      'Alterations, special-occasion tailoring and custom clothing, fitted by appointment in Charlottetown.',
    metaDescription:
      'Tailoring in Charlottetown, PEI: everyday alterations, bridal and formal wear, custom clothing and upholstery, all fitted by appointment.',
    intro:
      'From a hem that finally sits right to a bridal gown built around you, every piece starts with a proper fitting, a clear quote and a pickup date you can plan around.',
    content: [
      {
        heading: 'Tailoring services and quotes',
        paragraphs: [
          'Every quote depends on the garment, fabric and amount of work involved. We confirm it after your consultation, before any work begins. There is no appointment or consultation fee.',
          'Bring the shoes and undergarments you plan to wear with the piece. That is the difference between a hem that looks right on the stand and one that falls correctly when you move.',
        ],
        bullets: [
          'Daily wear: dress pants, shirts, skirts and basic repairs',
          'Special occasions: bridal gowns, prom dresses, formal wear and funeral attire',
          'Custom clothing: dresses, gowns, trousers, skirts and tops',
          'Upholstery: window treatments, linens, chair covers and cushions',
          'Standard turnaround is 3 to 7 days; rush work is available when the schedule allows',
          'Every quote and pickup date is confirmed before cutting begins',
        ],
      },
    ],
    overview: [
      'Every appointment starts with the garment on and a conversation about how you want it to fit. We pin, measure and mark together, then agree on the work, the quote and the date it will be ready. Nothing is cut until you are comfortable with the plan.',
      'For weddings, proms and other fixed dates, book one to two weeks ahead where possible. Complex gowns and custom pieces need more than one fitting, and the earlier we start, the more room there is for a calm, precise finish.',
    ],
    included: [
      'Professional fittings for everyday, formal and bridal wear',
      'Hemming, taking in, letting out and sleeve adjustments',
      'Bridal gown and prom dress alterations',
      'Custom dresses, skirts, trousers and tops',
      'Upholstery and home fabric items',
      'A clear quote and pickup date before work begins',
    ],
    forWho: [
      'Anyone with a garment that fits everywhere except one important place',
      'Brides and graduates who need a special-occasion piece to fit perfectly',
      'Customers who want a garment made from scratch rather than altered',
    ],
    steps: [
      {
        title: 'Consultation',
        description:
          'Try the piece on, talk through the fit and agree what needs changing, what the quote covers and when it will be ready.',
      },
      {
        title: 'Measure and fit',
        description:
          'We pin and measure with the shoes and undergarments you will wear, so the finished piece sits correctly in real life.',
      },
      {
        title: 'Craftsmanship',
        description:
          'The work is completed with careful stitching, pressed and checked against the fitting notes before you see it again.',
      },
      {
        title: 'Final fitting',
        description:
          'Try it on once more, check comfort and movement, and take it home with care notes for the fabric.',
      },
    ],
  },
  {
    slug: 'custom-sewing',
    title: 'Custom Sewing',
    metaTitle: 'Custom Sewing in Charlottetown, PEI | Your Seamstress',
    short:
      'Custom sewing made to your measurements, from one-off garments and linings to repairs that need a proper rebuild.',
    metaDescription:
      'Custom sewing in Charlottetown, PEI: made-to-measure garments, linings, structure and one-off repairs, all fitted by appointment at Your Seamstress.',
    intro:
      'Some pieces cannot be fixed with a standard alteration. We cut, fit and sew them properly, with the construction and finish worked out around you.',
    content: [
      {
        heading: 'Custom sewing and finishing',
        paragraphs: [
          'Custom sewing covers pieces that are made or rebuilt rather than simply adjusted: a garment cut to your measurements, a lining fitted and finished properly, structure added to hold a shape, or a favourite piece repaired beyond a quick fix.',
          'Bring the fabric, the garment you want copied, or reference photos. We will talk through construction, fit and finish, then confirm the quote and timeline before any cutting begins.',
        ],
        bullets: [
          'Made-to-measure garments and one-off pieces',
          'Linings, interlining and internal support',
          'Custom clothing, costumes and special-occasion pieces',
          'Rebuilding or repairing garments that need more than a standard alteration',
          'Pattern work, fittings and finish checks',
          'A clear quote and pickup date before work begins',
        ],
      },
    ],
    overview: [
      'Every custom sewing project starts with the piece or the idea. We talk about how it needs to fit, how it will be worn and what the finished inside should look like. Then we measure, make a plan and confirm the quote before cutting.',
      'Some projects need more than one fitting, especially structured garments or pieces made from delicate fabric. We build those checks into the timeline so the finished piece sits properly and feels comfortable.',
    ],
    included: [
      'Custom garments sewn from your measurements',
      'Linings, structure and internal finishing',
      'Pattern adjustments and mock-up fittings',
      'Special-occasion and everyday custom pieces',
      'Repairs and rebuilds beyond a standard alteration',
      'A clear quote and pickup date before work begins',
    ],
    forWho: [
      'Customers who have fabric or a design they want made into a finished piece',
      'Anyone who needs a lining, structure or interior finish added properly',
      'People with a garment that needs rebuilding rather than a simple alteration',
    ],
    steps: [
      {
        title: 'Consultation',
        description:
          'Bring the fabric, garment or reference. We talk through the fit, construction and finish you want, and agree on the scope.',
      },
      {
        title: 'Measure and plan',
        description:
          'We take measurements, plan the construction and confirm the quote and timeline before cutting begins.',
      },
      {
        title: 'Sew and fit',
        description:
          'The piece is cut and sewn, with a fitting along the way to check proportion, comfort and movement.',
      },
      {
        title: 'Final finish',
        description:
          'Try it on once more, check the inside finish and take it home with care notes for the fabric.',
      },
    ],
  },
  {
    slug: 'embroidery',
    title: 'Embroidery',
    metaTitle: 'Custom Embroidery in Charlottetown | Your Seamstress',
    short:
      'Custom machine embroidery for logos, monograms, gifts and uniforms, with 200+ thread colours and Canada-wide delivery.',
    metaDescription:
      'Custom embroidery in Charlottetown, PEI: logos, monograms, caps, hoodies and gifts. Over 200 colours, Canada-wide shipping and quotes in 48 hours.',
    intro:
      'Your logo, name or design stitched cleanly onto the things you actually wear and use, with a quote inside 48 hours and shipping across Canada.',
    content: [
      {
        heading: 'Embroidery setup and turnaround',
        paragraphs: [
          'New artwork needs a one-time digitizing fee to convert it into an embroidery file. We include the fee in your detailed quote and confirm it before production begins. There is no appointment or consultation fee. Send your design and we will reply within 48 hours.',
          'Choose from more than 200 thread colours, including 12 glow-in-the-dark shades. Single items are welcome, and finished orders can be picked up in Charlottetown or shipped anywhere in Canada.',
        ],
        bullets: [
          'One-time digitizing fee for new artwork, included in your quote',
          'Detailed quote within 48 hours',
          '200+ thread colours, including 12 glow-in-the-dark options',
          'Single items and bulk orders both welcome',
          'Canada-wide shipping available',
          'Designs approved before production begins',
        ],
      },
    ],
    overview: [
      'Embroidery starts with a good file. We review your artwork, digitize it for the fabric and stitch direction, and send a quote that covers setup, production and delivery. You approve the design before anything is sewn.',
      'From company uniforms and caps to monogrammed towels and gifts, we match thread colours as closely as possible and check every piece before it is packed. Low-resolution artwork may need cleaning up first; we will tell you before the order starts.',
    ],
    included: [
      'Design review, digitizing and setup',
      'Company logos on uniforms, caps and workwear',
      'Names, monograms and personal designs',
      'Hoodies, sweatshirts, shirts, polos and aprons',
      'Towels, napkins, bags and specialty items',
      'Quality inspection, packaging and Canada-wide shipping',
    ],
    forWho: [
      'Businesses and teams that need branded uniforms or staff apparel',
      'Customers ordering a personal gift, monogram or keepsake',
      'Event organizers, sports teams and fundraisers ordering in quantity',
    ],
    steps: [
      {
        title: 'Submit your design',
        description:
          'Send your logo, name or idea through the contact form. Tell us the item, quantity and date you need it.',
      },
      {
        title: 'Digitize and quote',
        description:
          'We convert the artwork into an embroidery file and send a detailed quote within 48 hours.',
      },
      {
        title: 'Production',
        description:
          'Once you approve the design and quote, the items are embroidered with the threads and placement you chose.',
      },
      {
        title: 'Quality check and delivery',
        description:
          'Every piece is inspected and packed, then collected in Charlottetown or shipped across Canada.',
      },
    ],
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getRelatedServices(currentSlug: string, count = 3): Service[] {
  const index = SERVICES.findIndex((s) => s.slug === currentSlug);
  if (index === -1) return SERVICES.slice(0, count);
  const related: Service[] = [];
  for (let i = 1; i <= count; i++) {
    related.push(SERVICES[(index + i) % SERVICES.length]);
  }
  return related;
}
