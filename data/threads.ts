export type ThreadCategory =
  | 'Alterations'
  | 'Embroidery'
  | 'Care'
  | 'News';

export interface ThreadSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface ThreadEntry {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: ThreadCategory;
  tags: string[];
  publishDate: string;
  isoDate: string;
  readTime: number;
  sections: ThreadSection[];
}

export const THREAD_CATEGORIES: readonly ('All' | ThreadCategory)[] = [
  'All',
  'Alterations',
  'Embroidery',
  'Care',
  'News',
] as const;

export const THREADS: ThreadEntry[] = [
  {
    slug: 'how-to-prepare-for-a-fitting',
    title: 'How to prepare for a fitting',
    metaTitle: 'How to Prepare for a Fitting | Your Seamstress PEI',
    metaDescription:
      'A practical fitting checklist: the shoes, undergarments and references that decide hem length, plus when to book a second fitting.',
    excerpt:
      'What to bring, what to wear and the one detail that decides where a hem actually falls.',
    category: 'Alterations',
    tags: ['Fittings', 'Alterations', 'Weddings'],
    publishDate: 'November 18, 2026',
    isoDate: '2026-11-18',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A good fitting is mostly preparation. The more accurately you can show us how you will wear the piece, the better the finished fit will be, and the fewer appointments it takes to get there.',
          'Here is what to bring and what to expect, whether the piece is a pair of work trousers or a wedding gown.',
        ],
      },
      {
        heading: 'Bring the shoes you will wear',
        paragraphs: [
          'Hem length is decided by the shoe. A dress measured in flats will sit differently in heels, and a trouser hem that looks right standing still can catch on the shoe when you walk.',
          'Bring the exact pair, including any heel protectors or insoles you plan to use. If the shoes are not available, bring a pair with the same heel height and tell us.',
        ],
      },
      {
        heading: 'Wear the undergarments you plan to use',
        paragraphs: [
          'Structured dresses, lightweight fabrics and strapless necklines all behave differently over different undergarments. Wearing the right ones at the fitting means the adjustments are made for the real silhouette, not an approximation.',
          'For bridal and formal fittings, bring the shapewear, bra and slip you intend to wear. It is also worth bringing the jewellery or belt if it changes where the neckline sits.',
        ],
      },
      {
        heading: 'Bring references, not just words',
        paragraphs: [
          'Photos help more than a description. A picture of the neckline you like, a garment that already fits the way you want, or a note about the one thing that bothers you gives us a clear target.',
          'If you are unsure, bring the piece and we will talk it through at the consultation. You do not need a finished plan before you arrive.',
        ],
      },
      {
        heading: 'Leave time for a second fitting',
        bullets: [
          'Simple hems and waist adjustments are often finished in one appointment.',
          'Bridal, prom and structured garments usually need two fittings.',
          'Book one to two weeks ahead for fixed dates, and longer for custom work.',
          'Tell us about the date as soon as you know it so the schedule has room for a final check.',
        ],
      },
    ],
  },
  {
    slug: 'choosing-embroidery-thread-colours',
    title: 'Choosing embroidery thread colours',
    metaTitle: 'Choosing Embroidery Thread Colours | Your Seamstress',
    metaDescription:
      'Why thread colour changes between the screen, the fabric and the shop lights, and how to choose a shade that reads at a distance.',
    excerpt:
      'How fabric, lighting and thread finish change the colour you thought you picked, and how to choose with confidence.',
    category: 'Embroidery',
    tags: ['Embroidery', 'Colour', 'Design'],
    publishDate: 'November 10, 2026',
    isoDate: '2026-11-10',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A thread colour that looks right on a screen can read completely differently on a navy hoodie or a cream towel. Fabric, lighting and the finish of the thread all change the result.',
          'These are the things we check before an embroidery order goes into production.',
        ],
      },
      {
        heading: 'Start with the fabric, not the logo file',
        paragraphs: [
          'Bring the actual item, or a swatch of the same fabric, whenever possible. A logo designed for white paper often needs a lighter or darker thread to stay legible on a dark garment.',
          'We lay threads against the fabric in daylight and under the shop lights, because the colour that works in one can disappear in the other.',
        ],
      },
      {
        heading: 'Think about contrast at a distance',
        paragraphs: [
          'Fine detail and two similar tones blur together from a few metres away. If the logo will be read across a room, choose a thread that separates clearly from the fabric and simplify the smallest details.',
          'A white logo on a white shirt can work with a tonal effect, but it needs a slightly different shade and a clean outline to read at all.',
        ],
      },
      {
        heading: 'Matte, sheen and glow',
        bullets: [
          'Most polyester embroidery threads have a slight sheen that catches light on caps and outerwear.',
          'Matte threads suit a softer, more understated look on linen and lightweight cotton.',
          'Metallic threads can lift a formal design but need careful artwork and a fabric that can support the stitch density.',
          'We carry 12 glow-in-the-dark colours for children’s items, costumes and novelty gifts.',
        ],
      },
      {
        heading: 'See the price before you commit',
        paragraphs: [
          'Send a photo of the item, the artwork and the quantity. We will confirm the closest thread matches and include them in the price, so there is no surprise when the finished order arrives.',
          'If you are choosing between two options, ask for both when we confirm the price. It is easier to decide with the garment and the threads in front of you.',
        ],
      },
    ],
  },
  {
    slug: 'alteration-timelines-for-weddings-and-prom',
    title: 'Alteration timelines for weddings and prom',
    metaTitle: 'Wedding and Prom Alteration Timelines | Your Seamstress',
    metaDescription:
      'A week-by-week alteration schedule for wedding and prom dresses, from the first consultation to the final pickup.',
    excerpt:
      'A realistic schedule for bridal and formal alterations, from the first fitting to the final pickup.',
    category: 'Alterations',
    tags: ['Bridal', 'Timeline', 'Special Occasions'],
    publishDate: 'October 29, 2026',
    isoDate: '2026-10-29',
    readTime: 5,
    sections: [
      {
        paragraphs: [
          'Formal wear is where timelines matter most. A dress that needs a hem, a bodice adjustment and a strap change is not a one-week job, especially in the middle of wedding season.',
          'This is the schedule we recommend so the final fitting is calm rather than a countdown.',
        ],
      },
      {
        heading: 'Eight to twelve weeks before',
        bullets: [
          'Bring the dress and the shoes for the first consultation.',
          'Decide on the neckline, straps and any structural changes before cutting.',
          'If you are still changing shape or ordering a final size, tell us so the fitting plan can account for it.',
          'Book the second fitting date before you leave.',
        ],
      },
      {
        heading: 'Four to six weeks before',
        paragraphs: [
          'This is the main fitting: hem, waist, bodice and any sleeve or strap work. Complex gowns may need a muslin or staged fitting to get the structure right before the outer fabric is touched.',
          'Bring the undergarments and jewellery you plan to wear. If the dress has a train or a detachable piece, bring it so the bustle and hem can be planned together.',
        ],
      },
      {
        heading: 'One to two weeks before',
        paragraphs: [
          'The final fitting checks movement, sitting, walking and photographs. Small adjustments are made now, and the dress is pressed and packed.',
          'Pick it up a few days before the event rather than the morning of. That leaves time to notice anything that shifted and bring it back if needed.',
        ],
      },
      {
        heading: 'If you are running late',
        paragraphs: [
          'Call us. Rush work is sometimes possible, but it depends on the schedule and the amount of work. A simple hem can often be turned around quickly; a full bodice rebuild cannot.',
          'The earlier we see the dress, the more options we have. A consultation two weeks out is still better than a panicked phone call the day before.',
        ],
      },
    ],
  },
  {
    slug: 'caring-for-embroidered-pieces',
    title: 'Caring for embroidered pieces',
    metaTitle: 'Caring for Embroidered Pieces | Your Seamstress PEI',
    metaDescription:
      'How to wash, dry, press and store embroidered garments so the threads stay smooth and the backing stays comfortable.',
    excerpt:
      'Simple washing, drying and storage habits that keep embroidery looking crisp for years.',
    category: 'Care',
    tags: ['Care', 'Embroidery', 'Laundry'],
    publishDate: 'October 16, 2026',
    isoDate: '2026-10-16',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'Embroidery is stitched to last, but the way a piece is washed and stored still makes a difference. A few simple habits keep the threads smooth and the backing comfortable.',
        ],
      },
      {
        heading: 'Turn it inside out',
        paragraphs: [
          'Wash embroidered items inside out on a gentle cycle with cold or lukewarm water. That protects the stitches from rubbing against zippers, buttons and the drum.',
          'Use a mild detergent and skip fabric softener, which can leave a residue on the threads. Avoid bleach unless the care label specifically allows it.',
        ],
      },
      {
        heading: 'Skip the dryer when you can',
        paragraphs: [
          'High heat can shrink fabric and dull thread. Hang or lay the piece flat to dry, reshaping it while damp. If you must use a dryer, choose the lowest setting and remove the item while it is still slightly damp.',
          'For structured garments, dry cleaning is often the safer choice. Tell the cleaner the piece is embroidered so they can handle it accordingly.',
        ],
      },
      {
        heading: 'Pressing and storage',
        bullets: [
          'Press on the reverse side, or use a pressing cloth over the embroidery.',
          'Do not run a hot iron directly across raised stitches or metallic thread.',
          'Fold rather than hang heavy embroidered garments so the weight does not pull the shoulders out of shape.',
          'Store clean and dry, away from damp basements and direct sunlight.',
        ],
      },
      {
        heading: 'When something needs fixing',
        paragraphs: [
          'Loose threads should be trimmed carefully, not pulled. If a stitch has come undone, bring the piece in before wearing it again so the repair stays small.',
          'A small repair now can save a much larger repair later. We are happy to look at an embroidered piece and tell you what it needs.',
        ],
      },
    ],
  },
  {
    slug: 'studio-note-embroidery-orders-only',
    title: 'An update: embroidery orders only, for now',
    metaTitle: 'Embroidery Orders Only for Now | Your Seamstress PEI',
    metaDescription:
      'Why tailoring is paused, what embroidery orders are still available, and how existing appointments are being handled.',
    excerpt:
      'Sana is taking care of her health and expecting. Tailoring will be back soon, and embroidery remains open.',
    category: 'News',
    tags: ['News', 'Update', 'Embroidery'],
    publishDate: 'October 2, 2026',
    isoDate: '2026-10-02',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'A short update from the shop: our seamstress is taking care of her health and expecting a new arrival. Tailoring and alteration appointments are paused for now, and will return as soon as she is ready.',
          'Embroidery orders remain open. If you have a design, a monogram or a batch of uniforms to stitch, we can still review it, confirm pricing and complete it.',
        ],
      },
      {
        heading: 'What is available now',
        bullets: [
          'New embroidery orders, including corporate logos and personal monograms',
          'Pricing confirmed after we review your design',
          'Canada-wide shipping',
          'Pickup in Charlottetown by arrangement',
        ],
      },
      {
        heading: 'What is paused',
        paragraphs: [
          'New alteration and custom-clothing appointments are on hold until tailoring returns. If you have an existing booking, we will contact you directly to confirm the new date.',
          'The contact form and phone line are still open. If you are not sure whether your request fits the current schedule, ask us and we will tell you honestly.',
        ],
      },
      {
        heading: 'Thank you',
        paragraphs: [
          'Thank you to everyone who has sent kind messages. We are looking forward to getting back to full appointments, and to fitting all the pieces that are waiting.',
        ],
      },
    ],
  },
];

export function getThreadBySlug(slug: string): ThreadEntry | undefined {
  return THREADS.find((r) => r.slug === slug);
}

export function getRelatedThreads(currentSlug: string, count = 3): ThreadEntry[] {
  const index = THREADS.findIndex((r) => r.slug === currentSlug);
  if (index === -1) return THREADS.slice(0, count);
  const next: ThreadEntry[] = [];
  for (let i = 1; i <= count; i++) {
    next.push(THREADS[(index + i) % THREADS.length]);
  }
  return next;
}
