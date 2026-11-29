/** PostCategory type. */
/** Module for posts (payload/seed/posts.ts). */
export type PostCategory =
  | 'Alterations'
  | 'Embroidery'
  | 'Care'
  | 'News';

/** PostSection interface. */
export interface PostSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

/** PostEntry interface. */
export interface PostEntry {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: PostCategory;
  tags: string[];
  publishDate: string;
  isoDate: string;
  readTime: number;
  sections: PostSection[];
}

/** POST_CATEGORIES. */
export const POST_CATEGORIES: readonly ('All' | PostCategory)[] = [
  'All',
  'Alterations',
  'Embroidery',
  'Care',
  'News',
] as const;

/** POSTS. */
export const POSTS: PostEntry[] = [
  {
    slug: 'how-to-prepare-for-a-fitting',
    title: 'How to prepare for a fitting',
    metaTitle: 'How to Prepare for a Fitting | Your Seamstress and Embroidery PEI',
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
          'Here is what to bring and what to expect, whether the piece is a pair of trousers or a wedding gown.',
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
          'Book one to two weeks ahead for fixed dates, and longer for custom pieces.',
          'Tell us about the date as soon as you know it so the schedule has room for a final check.',
        ],
      },
    ],
  },
  {
    slug: 'choosing-embroidery-thread-colours',
    title: 'Choosing embroidery thread colours',
    metaTitle: 'Choosing Embroidery Thread Colours | Your Seamstress and Embroidery',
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
    metaTitle: 'Wedding and Prom Alteration Timelines | Your Seamstress and Embroidery',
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
          'Call us. Rush orders are sometimes possible, but it depends on the schedule and the scope. A simple hem can often be turned around quickly; a full bodice rebuild cannot.',
          'The earlier we see the dress, the more options we have. A consultation two weeks out is still better than a panicked phone call the day before.',
        ],
      },
    ],
  },
  {
    slug: 'caring-for-embroidered-pieces',
    title: 'Caring for embroidered pieces',
    metaTitle: 'Caring for Embroidered Pieces | Your Seamstress and Embroidery PEI',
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
    metaTitle: 'Embroidery Orders Only for Now | Your Seamstress and Embroidery PEI',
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
  {
    slug: 'how-to-hem-trousers',
    title: 'How to hem trousers without losing the finish',
    metaTitle: 'How to Hem Trousers Without Losing the Finish | Your Seamstress and Embroidery',
    metaDescription:
      'Choosing a hem length, keeping an original hem and handling linings, cuffs and tapered legs when you shorten trousers.',
    excerpt:
      'The difference between a hem that hangs cleanly and one that looks shortened is in the preparation.',
    category: 'Alterations',
    tags: ['Hemming', 'Trousers', 'Fit'],
    publishDate: 'November 26, 2026',
    isoDate: '2026-11-26',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'Hemming looks simple until the finished trouser hangs differently from the one you tried on. A clean hem depends on the shoe, the fabric and the shape of the leg, not only on how much length is removed.',
          'These are the checks we make before a trouser leg is cut.',
        ],
      },
      {
        heading: 'Decide the length on the shoe',
        paragraphs: [
          'Bring the shoes you will wear most often. A hem measured in flat shoes will sit too short in heels, and a leg that looks right standing still can catch on the shoe when you walk.',
          'Decide whether you want a full break, a slight break or no break at all. A tailored, clean line usually means the hem just touches the shoe, while a softer break carries more fabric at the front.',
        ],
      },
      {
        heading: 'Keep the original hem when it matters',
        paragraphs: [
          'Jeans and some casual trousers have a worn, faded original hem that is difficult to recreate. Keeping that hem and reattaching it preserves the finish, though it adds a seam inside the leg.',
          'On dress trousers, a new hem with the original allowance and a hand-finished stitch often looks cleaner than saving a heavy factory hem.',
        ],
      },
      {
        heading: 'Mind the taper, lining and cuffs',
        bullets: [
          'A tapered leg may need the side seam adjusted as well as the length, or the hem will sit unevenly.',
          'Lined trousers need the lining shortened to match, with enough ease to sit above the outer hem.',
          'Cuffs can sometimes be moved, but the crease and the available fabric limit how much length can be recovered.',
          'Heavy fabrics need a deeper hem allowance so the trouser hangs properly instead of flaring at the ankle.',
        ],
      },
      {
        heading: 'Walk before you sew',
        paragraphs: [
          'Pin the hem, then walk, sit and climb a stair before anything is cut. The back of the leg often needs to be slightly longer than the front, and that shows only in movement.',
          'A few extra minutes at the fitting are easier than reopening a finished hem.',
        ],
      },
    ],
  },
  {
    slug: 'studio-note-holiday-embroidery-dates',
    title: 'Holiday embroidery: dates to know',
    metaTitle: 'Holiday Embroidery Dates and Shipping | Your Seamstress and Embroidery',
    metaDescription:
      'Cut-off dates for holiday embroidery orders, how shipping time affects the schedule, and what to send with your artwork.',
    excerpt:
      'A practical calendar for holiday embroidery, from artwork approval to the last shipping day.',
    category: 'News',
    tags: ['News', 'Holiday', 'Shipping'],
    publishDate: 'November 25, 2026',
    isoDate: '2026-11-25',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'Holiday embroidery is a schedule question as much as a design question. Artwork approval, digitizing, stitching and shipping all take time, and the postal service gets busier through December.',
          'If you are ordering gifts or staff pieces, plan backwards from the date you need them in hand.',
        ],
      },
      {
        heading: 'Send artwork early',
        paragraphs: [
          'Send the logo or lettering as a vector file if you have one, or the highest-resolution image available. Tell us the item, the size of the design and the quantity, even if the final count is not fixed yet.',
          'We review the artwork and confirm the price before production. Changes after approval can push the order back, so check names and spelling carefully at that stage.',
        ],
      },
      {
        heading: 'Dates to plan around',
        bullets: [
          'Canada-wide shipping orders should be approved by the first week of December.',
          'Local pickup orders can usually be approved a little later, depending on the schedule.',
          'Bulk orders for teams and events need more time than a single gift.',
          'If your date is fixed, tell us at the start so we can confirm whether the timeline works.',
        ],
      },
      {
        heading: 'What to include with the order',
        bullets: [
          'The garment or item, if you are supplying it.',
          'The artwork and the exact wording.',
          'The placement and approximate size.',
          'The quantity by size or colour, and the date you need it.',
        ],
      },
      {
        heading: 'Local pickup and shipping',
        paragraphs: [
          'Embroidery can be collected in Charlottetown by arrangement or shipped across Canada. If you are shipping a gift directly to someone else, include the address and a note so we can confirm the timing.',
          'The shop phone and contact form are the fastest ways to check the current schedule.',
        ],
      },
    ],
  },
  {
    slug: 'storing-a-wedding-dress',
    title: 'Storing a wedding dress after the wedding',
    metaTitle: 'How to Store a Wedding Dress After the Wedding | Your Seamstress and Embroidery',
    metaDescription:
      'Clean before storage, choose the right box, avoid plastic and check the dress periodically so it stays ready for the next generation.',
    excerpt:
      'Clean it first, skip the plastic bag and give the box a cool, dry place. A dress stored well is easier to revisit.',
    category: 'Care',
    tags: ['Bridal', 'Storage', 'Care'],
    publishDate: 'November 21, 2026',
    isoDate: '2026-11-21',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A wedding dress is usually stored in a hurry, still carrying makeup, perspiration and a little confetti. The way it goes into storage decides how it looks when it comes out, whether that is next year or in twenty.',
        ],
      },
      {
        heading: 'Clean before you store',
        paragraphs: [
          'Have the dress cleaned by a specialist before it is packed. Stains that are invisible on the day can darken over time, and sugar, sweat and makeup attract pests and damage fibres.',
          'Ask the cleaner to inspect the hem, underarms and lining. Point out any marks you noticed, even if they seem small.',
        ],
      },
      {
        heading: 'Choose a breathable box',
        paragraphs: [
          'Avoid sealed plastic bags and vacuum bags. They trap moisture and can yellow fabric or create creases that are hard to remove. Use an acid-free, breathable storage box made for textiles.',
          'If the dress came with a plastic garment bag, use it only for transport, not for long-term storage.',
        ],
      },
      {
        heading: 'Where to keep it',
        bullets: [
          'Choose a cool, dry space away from direct sunlight.',
          'Avoid attics, basements and garages where heat and damp fluctuate.',
          'Do not hang a heavy beaded dress by the straps for years; fold it with tissue as the box instructions suggest.',
          'Keep the box off the floor and away from exterior walls.',
        ],
      },
      {
        heading: 'Check it once a year',
        paragraphs: [
          'Open the box once a year, briefly, to check for damp, pests or new marks. Refold along different lines so the fabric does not take a permanent crease.',
          'If you find a stain or a loose bead, bring the dress in before putting it away again. Small problems are easier to fix early.',
        ],
      },
    ],
  },
  {
    slug: 'monogram-styles-and-placement',
    title: 'Monogram styles and where to place them',
    metaTitle: 'Monogram Styles and Placement Guide | Your Seamstress and Embroidery',
    metaDescription:
      'Block or script, two or three letters, cuffs or chest: a practical guide to choosing a monogram that suits the piece.',
    excerpt:
      'The right monogram depends on the item, the fabric and who will use it. Start with the letters, then choose the style.',
    category: 'Embroidery',
    tags: ['Monograms', 'Gifts', 'Personalisation'],
    publishDate: 'November 20, 2026',
    isoDate: '2026-11-20',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A monogram is a small mark with a lot of decisions inside it: which letters, in what order, in what style, and where. Get those right and the piece looks considered rather than labelled.',
        ],
      },
      {
        heading: 'Start with the letters',
        paragraphs: [
          'The traditional three-letter monogram puts the surname initial in the centre, slightly larger, with the first and middle initials on either side. A two-letter monogram is simpler for couples or for a name that is already long.',
          'For a single person, a first initial or a full name in a clean script is often the most versatile. For a couple, decide whether the shared surname or both first names should lead.',
        ],
      },
      {
        heading: 'Choose a style that suits the fabric',
        bullets: [
          'Block letters read clearly on towels, robes, bags and uniforms.',
          'A script monogram suits handkerchiefs, cuffs, napkins and fine shirting.',
          'Interlocking letters can look elegant, but they need enough size to stay legible.',
          'Keep very small monograms simple; fine detail disappears at cuff scale.',
        ],
      },
      {
        heading: 'Placement changes the feel',
        bullets: [
          'A chest monogram on a shirt is traditional and visible.',
          'A cuff monogram is more discreet and works well on dress shirts.',
          'On a towel or robe, a centred monogram reads as a gift.',
          'On a baby blanket or knit, choose a soft backing and a placement that does not rub.',
        ],
      },
      {
        heading: 'A note on gifts',
        paragraphs: [
          'If the monogram is a surprise, confirm the spelling and the order of the letters with the person receiving it, or with someone close to them. Initials are easy to assume and awkward to unpick.',
          'Send us the item, the letters and the placement you have in mind. We will confirm the size and style before stitching.',
        ],
      },
    ],
  },
  {
    slug: 'choosing-a-wedding-dress-bustle',
    title: 'Choosing a bustle for your wedding dress',
    metaTitle: 'Choosing a Wedding Dress Bustle | Your Seamstress and Embroidery',
    metaDescription:
      'Bustle styles, train weight and the dance-floor test: how to plan a bustle that holds through the reception.',
    excerpt:
      'A bustle is structural, not decorative. The right one depends on the train, the fabric and how you plan to move.',
    category: 'Alterations',
    tags: ['Bridal', 'Bustle', 'Weddings'],
    publishDate: 'November 14, 2026',
    isoDate: '2026-11-14',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A bustle has to do a physical job: lift the train off the floor and keep it there through photographs, dinner and dancing. The style that suits the dress is the one that can carry its weight.',
        ],
      },
      {
        heading: 'Bring the dress and the shoes',
        paragraphs: [
          'The bustle is planned at a fitting, with the dress on and the shoes you will wear. The hem length and the way the train falls both change once the dress is on a body and off the hanger.',
          'Bring the underskirt, petticoat and any detachable pieces. If the dress has a long train or heavy beading, allow extra time for the fitting.',
        ],
      },
      {
        heading: 'Common bustle styles',
        bullets: [
          'A French bustle lifts the train in sections with hidden ties underneath, creating soft folds.',
          'An American bustle lifts the train to the waist with buttons or hooks on top, giving a cleaner line.',
          'A ballroom bustle folds the train up and under so the back looks like a full skirt.',
          'A wrist loop is a temporary option for a short train, but it is not a substitute for a bustle during a long reception.',
        ],
      },
      {
        heading: 'Test it while moving',
        paragraphs: [
          'Once the bustle is pinned, walk, sit, turn and dance a little. Have someone take a photograph from behind. A bustle that looks neat standing still can pull open as soon as you move.',
          'Check that the weight is distributed and that no hook digs in. If the train is heavy, more attachment points may be needed than the first plan suggested.',
        ],
      },
      {
        heading: 'Plan it at the fitting',
        paragraphs: [
          'Do not leave the bustle until the final week. It needs time to be tested, adjusted and, if necessary, reworked. A bustle that is planned early is one less thing to think about on the day.',
        ],
      },
    ],
  },
  {
    slug: 'pressing-tailored-clothes',
    title: 'Pressing vs ironing tailored clothes',
    metaTitle: 'Pressing vs Ironing Tailored Clothes | Your Seamstress and Embroidery',
    metaDescription:
      'Why pressing is slower than ironing, how to use steam and a pressing cloth, and which pieces should go to a professional.',
    excerpt:
      'Pressing uses weight and steam to shape a garment. Ironing moves the iron across it. The difference shows in the finish.',
    category: 'Care',
    tags: ['Pressing', 'Ironing', 'Care'],
    publishDate: 'November 8, 2026',
    isoDate: '2026-11-08',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'Ironing is the motion most of us learned at a kitchen table: back and forth until the wrinkles loosen. Pressing is slower. The iron is placed, held and lifted, letting heat and steam do the work without stretching the cloth.',
          'On tailored clothing, that difference is visible in the seams, the lapels and the way a jacket hangs.',
        ],
      },
      {
        heading: 'Set up the board properly',
        bullets: [
          'Use a clean pressing cloth over wool, dark colours and anything with a sheen.',
          'Fill the iron with water and let it reach full steam before you begin.',
          'Set the temperature for the fibre, starting lower than you think.',
          'Keep a pressing ham or a rolled towel nearby for curved seams and shoulders.',
        ],
      },
      {
        heading: 'Press in sections',
        paragraphs: [
          'Press the inside of the garment first: seams, darts and the back of the fabric. Then turn it over and press the outside through a cloth, lifting the iron rather than sliding it.',
          'On a jacket, press the lapels and collar over a curved surface so they keep their shape. Do not press a sharp crease where the garment was designed to roll.',
          'Let each section cool and dry before moving on. Fabric that is pressed while damp can stretch, and a crease set into the wrong place is difficult to remove.',
        ],
      },
      {
        heading: 'When to stop',
        paragraphs: [
          'If a stain, shine or scorch mark appears, stop. Further heat usually makes it worse. Bring the piece in if it is a jacket, coat or something with structure, and let a professional assess it.',
          'For most tailored garments, a light press after each wear is enough. Over-pressing flattens the texture and can leave a hard edge along the seams.',
        ],
      },
    ],
  },
  {
    slug: 'suit-alterations-in-order',
    title: 'Suit alterations: what to change, and in what order',
    metaTitle: 'Suit Alterations: What to Change and in What Order | Your Seamstress and Embroidery',
    metaDescription:
      'Shoulders first, then sleeves, waist and length. The order that keeps a suit balanced through alterations.',
    excerpt:
      'A suit is a system of proportions. Change the shoulders last and the rest of the jacket may no longer line up.',
    category: 'Alterations',
    tags: ['Suits', 'Tailoring', 'Fit'],
    publishDate: 'November 4, 2026',
    isoDate: '2026-11-04',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A suit jacket is built around the shoulders. Every other adjustment, from the sleeve length to the waist, is measured from that structure. If the shoulders change, the rest of the fitting has to be reconsidered.',
        ],
      },
      {
        heading: 'Start at the shoulders',
        paragraphs: [
          'Check the shoulder seam sits at the edge of the shoulder and that the collar hugs the neck without a gap. Shoulder alterations are possible, but they are the most involved change on a jacket and should be decided before anything is shortened.',
          'If the shoulders are far outside your natural line, a smaller jacket size may be a better starting point than a large alteration.',
        ],
      },
      {
        heading: 'Sleeves and cuffs',
        paragraphs: [
          'Sleeve length is checked with the shirt cuff you will wear. A little shirt cuff should show, but the exact amount is a matter of taste. Working buttonholes limit how much a sleeve can be shortened from the cuff end.',
          'If the sleeve has to come up more than a small amount, the buttons may need to be moved or the sleeve adjusted from the shoulder instead.',
        ],
      },
      {
        heading: 'Waist and seat',
        bullets: [
          'A jacket waist can usually be taken in at the side seams.',
          'Letting a jacket out depends on the seam allowance left inside.',
          'Trouser waists can be adjusted, but the seat and rise are more limited.',
          'Check pockets and lining after any waist change so they still sit flat.',
        ],
      },
      {
        heading: 'Trouser length last',
        paragraphs: [
          'Hem the trousers after the waist and seat are settled, and with the shoes you plan to wear. A change at the waist can shift how the leg falls, so the length is the final check rather than the first.',
          'Try the full suit on at the end, with the shirt and shoes, and move around. The pieces should work together, not just measure correctly on the table.',
        ],
      },
    ],
  },
  {
    slug: 'what-is-embroidery-digitizing',
    title: 'What digitizing means for an embroidery order',
    metaTitle: 'What Embroidery Digitizing Means | Your Seamstress and Embroidery',
    metaDescription:
      'How artwork becomes a stitch file: pathing, stitch types, fabric choice and why a one-time digitizing fee is normal.',
    excerpt:
      'Digitizing is the step between a logo file and a sewing machine. It decides how clean the finished embroidery looks.',
    category: 'Embroidery',
    tags: ['Digitizing', 'Artwork', 'Embroidery'],
    publishDate: 'October 30, 2026',
    isoDate: '2026-10-30',
    readTime: 5,
    sections: [
      {
        paragraphs: [
          'A logo can look perfect on a screen and still stitch badly. Digitizing is the process of turning that artwork into a file the embroidery machine can follow, with a starting point, a path and a set of stitch instructions.',
          'It is not the same as saving an image in a different format. The digitizer has to decide how the design will be built in thread.',
        ],
      },
      {
        heading: 'A stitch file is not a picture',
        paragraphs: [
          'The machine needs to know where to start, which direction to stitch and how to move between elements. A clean digitized file keeps the stitching continuous, hides the jumps and prevents the design from pulling the fabric.',
          'Small text, thin lines and gradients are the usual trouble spots. They may need to be simplified or enlarged to stitch clearly.',
        ],
      },
      {
        heading: 'Pathing and stitch types',
        bullets: [
          'A running stitch suits fine outlines and delicate detail.',
          'A satin stitch gives a smooth, raised edge but needs enough width to sit evenly.',
          'Fill stitches cover larger areas and can be layered for shading.',
          'Underlay sits beneath the design to support the stitches and help the fabric stay flat.',
        ],
      },
      {
        heading: 'Fabric changes the file',
        paragraphs: [
          'The same logo may need a different file for a cap, a fleece jacket and a towel. Stretch, pile and curvature all affect how the stitches behave, and a file built for flat cotton can pucker on a knit.',
          'Tell us what the item is before the file is made. If the design will be used on several garments, we can discuss whether one file is enough or whether a second version makes sense.',
        ],
      },
      {
        heading: 'What to send',
        bullets: [
          'A vector file such as SVG, EPS, AI or PDF is ideal.',
          'A high-resolution PNG or JPG can work if the edges are clean.',
          'Include the exact wording, spelling and colours.',
          'Tell us the finished width you have in mind and where it will sit.',
        ],
      },
      {
        heading: 'The one-time setup',
        paragraphs: [
          'Digitizing is usually charged once per design, then the file can be reused for future orders. The fee reflects the time spent preparing the artwork, not a charge for each garment.',
          'Once the file is approved, the embroidery itself can be quoted by item and quantity.',
        ],
      },
    ],
  },
  {
    slug: 'altering-through-pregnancy',
    title: 'Altering clothes through pregnancy and after',
    metaTitle: 'Altering Clothes Through Pregnancy and After | Your Seamstress and Embroidery',
    metaDescription:
      'Practical alterations for maternity and postpartum wardrobes, from waistband extenders to taking a garment back in.',
    excerpt:
      'A wardrobe can change with you. Some pieces can be let out, adapted or taken in again later; others are better left alone.',
    category: 'Alterations',
    tags: ['Maternity', 'Fit', 'Alterations'],
    publishDate: 'October 24, 2026',
    isoDate: '2026-10-24',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'Bodies change quickly, and a wardrobe that fitted last season may not fit this one. Alterations can buy time, but the right approach depends on the garment and on whether the change is temporary.',
        ],
      },
      {
        heading: 'What can be let out',
        bullets: [
          'Trouser and skirt waistbands with a generous seam allowance can often be expanded.',
          'Side seams on dresses and tops may have room to move.',
          'A panel of matching or complementary fabric can be added to a waistband.',
          'Wrap dresses and adjustable styles are easier to adapt than fixed waistlines.',
        ],
      },
      {
        heading: 'Temporary adaptations',
        paragraphs: [
          'A waistband extender or a hidden elastic insert can make a favourite pair of trousers wearable for a few months without permanently changing them. These are practical, reversible solutions for office clothes and everyday pieces.',
          'For formalwear, consider whether the garment can be altered again afterwards. A dress with a simple side seam is easier to bring back in than a structured bodice with boning.',
        ],
      },
      {
        heading: 'After the baby',
        paragraphs: [
          'Some pieces can be returned to their original shape, while others may need a new fitting once things settle. Wait until you are comfortable and the timeline is realistic before making permanent changes.',
          'If a garment was let out for pregnancy, keep the removed fabric or note the alteration so it can be taken back in cleanly later.',
        ],
      },
      {
        heading: 'Keep one good fitting piece',
        paragraphs: [
          'It helps to have one outfit that fits well at each stage, rather than a wardrobe of almost-right clothes. Choose a piece you like, have it fitted properly, and let the rest wait until you know what you need.',
          'Bring the garment and tell us what stage you are planning for. We will be honest about what can be adjusted and what is better left for later.',
        ],
      },
    ],
  },
  {
    slug: 'embroidering-knitwear',
    title: 'Stitching on knits without puckering',
    metaTitle: 'Embroidery on Knitwear Without Puckering | Your Seamstress and Embroidery',
    metaDescription:
      'Backing, stitch density and hooping tension: how to embroider sweaters, polos and baby knits so the fabric stays flat.',
    excerpt:
      'Knit fabric stretches. Embroidery does not. The balance between the two is what keeps a design sitting flat.',
    category: 'Embroidery',
    tags: ['Knitwear', 'Backing', 'Embroidery'],
    publishDate: 'October 15, 2026',
    isoDate: '2026-10-15',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'A design that stitches perfectly on a canvas tote can ripple on a sweater. Knits move, and embroidery adds structure. The goal is to support the fabric without stretching it out of shape.',
        ],
      },
      {
        heading: 'Support the stretch',
        paragraphs: [
          'A cut-away or tear-away backing stabilises the area under the stitches. On very stretchy knits, a fusible backing or a layer of solvy on top can help the stitches sit cleanly.',
          'The backing should be large enough to hold the fabric around the design, not just under it. A small patch of backing lets the edges curl.',
        ],
      },
      {
        heading: 'Keep the density in check',
        bullets: [
          'Too many stitches per inch can stiffen the knit and cause it to pucker.',
          'Large filled areas are heavier than outlines; consider a lighter fill or a smaller design.',
          'Fine detail may need to be simplified on a textured knit.',
          'A test stitch on a spare piece of the same fabric is always worth the time.',
        ],
      },
      {
        heading: 'Hoop gently',
        paragraphs: [
          'The fabric should be smooth and secure, not pulled tight. Over-hooping stretches the knit, and the design relaxes into a ripple when the hoop is removed.',
          'For finished garments that cannot be hooped easily, a magnetic hoop or a careful floating technique may be better. The goal is even tension across the whole design.',
        ],
      },
      {
        heading: 'Check the inside',
        paragraphs: [
          'Look at the back of the embroidery before the item is finished. Loose threads, a scratchy backing or a bunched seam will be felt against the skin, especially on baby clothes and lightweight sweaters.',
          'A soft cover stitch or a trimmed backing can make the difference between a piece that is worn often and one that stays in the drawer.',
        ],
      },
    ],
  },
  {
    slug: 'zipper-repair-or-replace',
    title: 'When a zipper can be repaired, and when it needs replacing',
    metaTitle: 'Zipper Repair or Replacement | Your Seamstress and Embroidery',
    metaDescription:
      'Stuck sliders, missing teeth and split tape: a quick guide to zipper repairs and when a full replacement is the better fix.',
    excerpt:
      'Not every zipper failure means a new zipper. The slider, the teeth and the tape each point to a different repair.',
    category: 'Alterations',
    tags: ['Repairs', 'Zippers', 'Outerwear'],
    publishDate: 'October 8, 2026',
    isoDate: '2026-10-08',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'A zipper that will not close does not always need to be replaced. Sometimes the slider has loosened, sometimes a tooth is bent, and sometimes the tape has pulled away from the seam. Each has a different fix.',
        ],
      },
      {
        heading: 'Start with the slider',
        paragraphs: [
          'If the zipper closes at the bottom but pops open behind the slider, the slider may simply be worn. A jeweller or tailor can sometimes crimp it tighter or replace just the slider, which is much cheaper than a full zipper.',
          'Do not force a stuck slider with pliers. It can bend the teeth and turn a small repair into a replacement.',
        ],
      },
      {
        heading: 'When the teeth are damaged',
        paragraphs: [
          'A single missing or bent tooth near the top can sometimes be worked around, but a gap in the middle of the zipper will keep splitting. In that case, replacing the zipper is usually the reliable fix.',
          'On coats and bags, the zipper may be sewn into a lining or a bound edge. Replacing it takes more time, but it can still be worth it when the rest of the piece is in good condition.',
        ],
      },
      {
        heading: 'Tape and fabric',
        bullets: [
          'If the zipper tape has pulled away from the seam, it can often be restitched.',
          'If the fabric beside the zipper has torn, a small patch or reinforcement may be needed.',
          'On stretch fabrics, the zipper needs to be sewn with the right amount of ease so it does not wave.',
          'Check the pull tab and the top stop as well; small parts are easier to replace before they fail.',
        ],
      },
      {
        heading: 'Before you force it',
        paragraphs: [
          'If a zipper is stuck, bring it in before applying force. A little lubrication or a new slider may be all it needs, and the surrounding fabric stays intact.',
        ],
      },
    ],
  },
  {
    slug: 'embroidering-caps',
    title: 'Embroidering caps: what changes at the front',
    metaTitle: 'Embroidering Caps: What Changes at the Front | Your Seamstress and Embroidery',
    metaDescription:
      'Curved frames, smaller designs and tighter detail: how cap embroidery differs from stitching on flat fabric.',
    excerpt:
      'A cap is not a flat surface. The curve, the seam and the size of the front panel all shape what a design can do.',
    category: 'Embroidery',
    tags: ['Caps', 'Logos', 'Workwear'],
    publishDate: 'September 29, 2026',
    isoDate: '2026-09-29',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'Cap embroidery is stitched on a curved frame, often on a structured front panel with a seam running down the middle. The design has to fit that shape without distortion.',
        ],
      },
      {
        heading: 'Design for the curve',
        bullets: [
          'Keep the design compact; a wide logo wraps around the curve and looks stretched.',
          'Leave room between the design and the centre seam.',
          'Avoid long, thin lines that can distort on the curve.',
          'Check the design at the actual cap width, not on a flat screen.',
        ],
      },
      {
        heading: 'Keep detail readable',
        paragraphs: [
          'Small text and fine outlines are harder to stitch on a cap than on a flat garment. If the logo has tiny lettering, we may suggest a simplified version for the cap or a larger design on a different item.',
          'Thread colour matters too. A low-contrast design on a textured cap can disappear, especially in photographs.',
        ],
      },
      {
        heading: 'Check the placement',
        paragraphs: [
          'The front panel sits at different heights depending on the cap style. We check the placement on the actual cap, with the brim facing the right way, before stitching.',
          'If the caps are part of a uniform, keep the placement consistent across the order. A small difference is noticeable when a team stands together.',
        ],
      },
    ],
  },
  {
    slug: 'what-can-and-cannot-be-altered',
    title: 'What can and cannot be altered',
    metaTitle: 'What Can and Cannot Be Altered | Your Seamstress and Embroidery',
    metaDescription:
      'Shoulders, waists, sleeves and hems: an honest guide to which changes are straightforward and which can change a garment.',
    excerpt:
      'Most garments can be adjusted, but not every adjustment is worth making. Here is where the limits usually sit.',
    category: 'Alterations',
    tags: ['Alterations', 'Fit', 'Expectations'],
    publishDate: 'September 18, 2026',
    isoDate: '2026-09-18',
    readTime: 5,
    sections: [
      {
        paragraphs: [
          'A good alterations shop will tell you when a change is possible and when it will not give you the result you want. The difference is usually in the construction, the seam allowance and the way the garment is cut.',
        ],
      },
      {
        heading: 'Usually straightforward',
        bullets: [
          'Hems on trousers, skirts and dresses.',
          'Taking in or letting out a waistband with enough seam allowance.',
          'Shortening sleeves from the cuff.',
          'Replacing buttons, adding a hook or adjusting a strap.',
          'Simple repairs to seams and zippers.',
        ],
      },
      {
        heading: 'Possible, with trade-offs',
        bullets: [
          'Taking in a jacket waist changes the line of the pockets and the drape.',
          'Shortening a lined sleeve may require moving the lining and the buttons.',
          'Adjusting a shoulder can change the balance of the whole garment.',
          'Letting out a garment depends on hidden seam allowances, which are often small.',
        ],
      },
      {
        heading: 'Often not worth it',
        paragraphs: [
          'A garment that is several sizes too large may need so much reconstruction that the original shape is lost. A heavily beaded or bonded fabric may not survive unpicking. A jacket with shoulders far outside your natural line is usually better replaced than rebuilt.',
          'These are not absolute rules, but they are the cases where an honest conversation saves time and money.',
        ],
      },
      {
        heading: 'Ask before you buy',
        paragraphs: [
          'If you are shopping for a special piece, ask what can be altered before you commit. A garment that fits the shoulders and the bust but is slightly loose at the waist is usually a better starting point than one that is too small everywhere.',
          'Bring the piece in and we will tell you what is realistic.',
        ],
      },
    ],
  },
  {
    slug: 'building-a-uniform-embroidery-order',
    title: 'Building a uniform embroidery order',
    metaTitle: 'Building a Uniform Embroidery Order | Your Seamstress and Embroidery',
    metaDescription:
      'Placement, sizing, garment choice and approval: how to plan a uniform embroidery order that stays consistent across a team.',
    excerpt:
      'A uniform order works best when the logo, garment and placement are decided together, before the first stitch.',
    category: 'Embroidery',
    tags: ['Workwear', 'Logos', 'Bulk Orders'],
    publishDate: 'September 10, 2026',
    isoDate: '2026-09-10',
    readTime: 5,
    sections: [
      {
        paragraphs: [
          'A uniform order is a small production run. The logo has to work on every garment, the placement has to stay consistent, and the sizes have to be right before anything is stitched.',
        ],
      },
      {
        heading: 'Start with one garment',
        paragraphs: [
          'Choose the main garment first, whether that is a polo, a fleece, a shirt or an apron. Stitch a sample on that item before ordering the full quantity. The fabric and the fit will show whether the logo needs to be resized or simplified.',
          'If the uniform includes several garments, decide which one is the reference and keep the others consistent with it.',
        ],
      },
      {
        heading: 'Decide placement once',
        bullets: [
          'Left chest is the standard for most logos.',
          'A sleeve or back placement can carry a larger design.',
          'Caps and aprons have their own constraints, so check them separately.',
          'Write down the placement and size so future orders match.',
        ],
      },
      {
        heading: 'Sizes and quantities',
        paragraphs: [
          'Collect sizes before the order is placed, and add a small buffer for new staff or replacements. Embroidery is difficult to move between garments once it is stitched, so an extra blank is easier than a rush reorder.',
          'If the order is for an event, confirm the date and the number of wearers early. Bulk orders need more time than a single piece.',
        ],
      },
      {
        heading: 'Approve a sample',
        paragraphs: [
          'A sample stitch is the best way to catch a logo that is too detailed, a thread colour that disappears or a placement that sits differently on the body than on a screen.',
          'Once the sample is approved, keep a photo and the specifications with the order. That record makes the next uniform run much simpler.',
        ],
      },
    ],
  },
  {
    slug: 'embroidery-on-towels-and-linen',
    title: 'Choosing embroidery for towels and linen',
    metaTitle: 'Embroidery for Towels and Linen | Your Seamstress and Embroidery',
    metaDescription:
      'Pile, thread and stitch coverage: how to choose a design that sits well on towels, napkins, robes and table linen.',
    excerpt:
      'Towels and linen have a surface that moves. The best designs work with the weave instead of fighting it.',
    category: 'Embroidery',
    tags: ['Towels', 'Linen', 'Gifts'],
    publishDate: 'August 27, 2026',
    isoDate: '2026-08-27',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'A monogram on a towel is a classic gift, but towel pile and linen weave behave very differently under the needle. The design has to be chosen for the surface it will sit on.',
        ],
      },
      {
        heading: 'Mind the pile',
        paragraphs: [
          'Terry towels have loops that can swallow fine stitches. A slightly larger, simpler design with a stable backing sits above the pile and stays readable.',
          'Brushed or very fluffy towels may need a denser underlay, while flat-woven towels and linen can carry finer detail.',
        ],
      },
      {
        heading: 'Keep coverage sensible',
        bullets: [
          'A large, heavy fill can make a towel stiff and slow to dry.',
          'Outlines and light fills are often enough for a monogram.',
          'Fine script works better at a larger size than at a tiny one.',
          'Leave a margin from the hem so the design does not crowd the edge.',
        ],
      },
      {
        heading: 'Wash and wear',
        paragraphs: [
          'Embroidery on household linen will be washed often. Choose a thread and backing that can take regular laundering, and follow the care label for the item.',
          'If the piece is a gift, include a small note about washing it inside out and avoiding a hot iron directly on the stitches. It helps the embroidery last.',
        ],
      },
    ],
  },
  {
    slug: 'protecting-wool-from-moths',
    title: 'Protecting wool from moths',
    metaTitle: 'Protecting Wool From Moths | Your Seamstress and Embroidery',
    metaDescription:
      'Clean before storage, use cedar and airflow, and check wool coats and knitwear through the season to stop moth damage early.',
    excerpt:
      'Moths are attracted to soil and quiet. Clean wool, a little airflow and a regular check do more than a sealed bag.',
    category: 'Care',
    tags: ['Wool', 'Moths', 'Storage'],
    publishDate: 'August 12, 2026',
    isoDate: '2026-08-12',
    readTime: 4,
    sections: [
      {
        paragraphs: [
          'Moth damage usually appears as a small hole in a favourite sweater or a trail along a coat seam. By the time it is visible, the larvae have been at work for a while. Prevention is mostly about making wool less inviting.',
        ],
      },
      {
        heading: 'Clean before storage',
        paragraphs: [
          'Moths are drawn to perspiration, food and body oils, even when a garment looks clean. Wash or dry-clean wool before it goes away for the season, and pay attention to collars, cuffs and underarms.',
          'Store only clean items. A single unwashed sweater can attract moths to everything beside it.',
        ],
      },
      {
        heading: 'Store with airflow',
        bullets: [
          'Use breathable garment bags or cotton storage bags rather than sealed plastic.',
          'Keep wool in a cool, dry place away from damp and heat.',
          'Avoid packing wool too tightly; airflow helps prevent moisture and pests.',
          'Cedar blocks, lavender sachets and moth papers can help, but they are not a substitute for cleaning.',
        ],
      },
      {
        heading: 'Cedar and lavender',
        paragraphs: [
          'Cedar chests and lavender sachets are traditional for a reason, but their effect fades. Refresh or replace them each season, and place them near the garments rather than at the far end of a drawer.',
          'Do not put mothballs directly against fabric. They leave a strong odour and can damage some fibres.',
        ],
      },
      {
        heading: 'Check through the season',
        paragraphs: [
          'Look over wool coats, suits and knitwear every few months. Check the folds, the underarms and the darker corners of the closet. A small repair now is much easier than a rewoven patch later.',
          'If you find active moths, isolate the affected piece, clean the surrounding area and have the garment assessed before storing it again.',
        ],
      },
    ],
  },
  {
    slug: 'embroidery-for-baby-clothes',
    title: 'Embroidery for baby clothes and gifts',
    metaTitle: 'Embroidery for Baby Clothes and Gifts | Your Seamstress and Embroidery',
    metaDescription:
      'Soft backing, small designs and gentle placement: how to personalise baby clothes and blankets without making them uncomfortable.',
    excerpt:
      'A name on a baby blanket should be soft on both sides. The backing and placement matter as much as the design.',
    category: 'Embroidery',
    tags: ['Baby', 'Gifts', 'Soft Backing'],
    publishDate: 'July 22, 2026',
    isoDate: '2026-07-22',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'Personalised baby gifts are lovely, but a baby’s skin is sensitive and the garment will be washed constantly. The embroidery needs to be soft, secure and placed where it will not rub.',
        ],
      },
      {
        heading: 'Choose the right backing',
        paragraphs: [
          'A soft, cut-away backing or a wash-away stabiliser is usually better than a stiff tear-away for baby items. The back of the embroidery should feel smooth against the skin.',
          'If the item is a blanket, consider a design that sits in a corner rather than the centre, away from the face and hands.',
        ],
      },
      {
        heading: 'Keep the design small',
        bullets: [
          'A simple name or initial is easier to keep soft than a large filled design.',
          'Fine details can disappear after washing; choose a clear, open style.',
          'Avoid metallic threads and heavy appliqué on newborn clothing.',
          'Check that the stitching does not restrict stretch at a neckline or cuff.',
        ],
      },
      {
        heading: 'Placement for comfort',
        bullets: [
          'On a bodysuit, place the design on the chest rather than across the shoulder or side seam.',
          'On a blanket or towel, keep it away from the face and the main fold lines.',
          'On a hat, keep the design above the brim and not against the forehead.',
          'On a cardigan, avoid the button band and the underarm area.',
        ],
      },
      {
        heading: 'A note on heirlooms',
        paragraphs: [
          'If the piece is meant to be kept, use a design and thread that will age well. A classic name or monogram in a soft colour is easier to pass on than a trend-led graphic.',
          'Wash the item before the first use and follow the care label, and the embroidery will soften with the fabric.',
        ],
      },
    ],
  },
  {
    slug: 'washing-linen-and-cotton',
    title: 'Washing and pressing linen and cotton',
    metaTitle: 'Washing and Pressing Linen and Cotton | Your Seamstress and Embroidery',
    metaDescription:
      'Water temperature, shrinkage and steam: simple habits for keeping linen and cotton garments crisp and true to size.',
    excerpt:
      'Linen and cotton are forgiving fabrics, but heat and harsh washing still change them. A gentler routine keeps the fit.',
    category: 'Care',
    tags: ['Linen', 'Cotton', 'Laundry'],
    publishDate: 'June 18, 2026',
    isoDate: '2026-06-18',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'Linen and cotton are everyday fabrics, which makes it easy to treat them roughly. A little care keeps their shape, colour and texture through many more washes.',
        ],
      },
      {
        heading: 'Read the label first',
        paragraphs: [
          'The care label is the starting point, especially for blends and garments with lining or trim. If the label says dry clean, follow it; a linen jacket with a structured shoulder is not the same as a linen tea towel.',
        ],
      },
      {
        heading: 'Wash cooler than you think',
        bullets: [
          'Use cool or lukewarm water for most linen and cotton.',
          'Turn garments inside out to reduce surface wear.',
          'Skip fabric softener, which can coat the fibres and reduce absorbency.',
          'Wash whites separately and avoid chlorine bleach unless the label allows it.',
        ],
      },
      {
        heading: 'Dry with care',
        paragraphs: [
          'Shake the garment out before hanging or laying it flat. Linen can shrink with high heat, so keep the dryer on a low setting or line dry when possible.',
          'Dry cotton until it is slightly damp rather than bone dry. That makes pressing easier and reduces the chance of setting a hard crease.',
        ],
      },
      {
        heading: 'Press while damp',
        paragraphs: [
          'Linen and cotton respond well to steam. Press while the fabric is still slightly damp, or use a water spritz, and work in sections rather than sliding the iron back and forth.',
          'For a crisp finish on a shirt or napkin, press the inside first, then the outside through a cloth. Let the piece cool before folding it.',
        ],
      },
    ],
  },
  {
    slug: 'packing-tailored-clothes',
    title: 'Packing tailored clothes for travel',
    metaTitle: 'Packing Tailored Clothes for Travel | Your Seamstress and Embroidery',
    metaDescription:
      'Fold jackets, roll trousers and leave room for steam: how to pack tailored clothes so they arrive looking presentable.',
    excerpt:
      'The goal is not a perfectly flat suitcase. It is fewer sharp folds and enough airflow to let the garment recover.',
    category: 'Care',
    tags: ['Travel', 'Packing', 'Care'],
    publishDate: 'May 14, 2026',
    isoDate: '2026-05-14',
    readTime: 3,
    sections: [
      {
        paragraphs: [
          'Tailored clothes travel best when they are not compressed into a corner. A jacket can survive a flight if it is folded thoughtfully and given a little room to recover on arrival.',
        ],
      },
      {
        heading: 'Choose the bag',
        paragraphs: [
          'A garment bag is the easiest option for a jacket or dress, especially if you can carry it rather than check it. If you are using a suitcase, place the garment on top, where it is less likely to be crushed.',
          'Pack shoes separately and use shoe bags or a plastic bag so soles do not mark the fabric.',
        ],
      },
      {
        heading: 'Fold with the seams',
        bullets: [
          'Turn the jacket inside out to protect the outer surface.',
          'Fold along the existing seams rather than creating new sharp creases.',
          'Place tissue paper or a soft cloth between folds to cushion them.',
          'Roll trousers loosely from the hem instead of folding them flat.',
        ],
      },
      {
        heading: 'Roll, do not stuff',
        paragraphs: [
          'Packing tightly saves space but creates hard creases. Leave a little room at the top of the bag and put soft items around the tailored pieces, not on top of them.',
          'If space is limited, fold the jacket once and place it in the centre of the case, with softer clothes around the edges.',
        ],
      },
      {
        heading: 'When you arrive',
        bullets: [
          'Unpack as soon as you can.',
          'Hang the garment in the bathroom while you shower, so steam relaxes the creases.',
          'Use a hotel iron on low heat with a pressing cloth, or hang the piece overnight.',
          'Avoid pressing a jacket shoulder with a flat iron; use steam and your hand to reshape it.',
        ],
      },
    ],
  },
  {
    slug: 'studio-note-threads-archive',
    title: 'A new home for Threads',
    metaTitle: 'A New Home for Threads | Your Seamstress and Embroidery',
    metaDescription:
      'Threads now lives on the site, with fitting notes, embroidery guides and care advice in one searchable archive.',
    excerpt:
      'Threads has moved onto the site. The notes, guides and studio updates are now together in one archive.',
    category: 'News',
    tags: ['News', 'Threads', 'Website'],
    publishDate: 'February 5, 2026',
    isoDate: '2026-02-05',
    readTime: 2,
    sections: [
      {
        paragraphs: [
          'Threads started as a place for fitting notes and shop updates. It now lives on the site, where the articles can be read together and found again when they are needed.',
        ],
      },
      {
        heading: 'What is here',
        bullets: [
          'Practical guides to fittings, alterations and embroidery.',
          'Care advice for wool, linen, cotton and embroidered pieces.',
          'Studio notes about the shop, the schedule and new pieces.',
          'Answers to the questions that come up most often at the counter.',
        ],
      },
      {
        heading: 'How to use it',
        paragraphs: [
          'Browse by category or start with the newest notes. If you are preparing for an appointment, the fitting guides are a good place to begin. If you are caring for a piece, the care section covers the fabrics we see most often.',
          'The archive is also where we will post changes to the schedule, so it is worth checking before a seasonal appointment.',
        ],
      },
      {
        heading: 'What comes next',
        paragraphs: [
          'More notes will be added as the shop works through the year, including embroidery guides and answers to questions from customers. If there is something you would like covered, send it through the contact form.',
        ],
      },
    ],
  },
];

/** getPostBySlug. */
export function getPostBySlug(slug: string): PostEntry | undefined {
  return POSTS.find((r) => r.slug === slug);
}

/**
 * getRelatedPosts.
 * @param currentSlug - The current slug parameter.
 * @param count - The count parameter.
 */
export function getRelatedPosts(currentSlug: string, count = 3): PostEntry[] {
  const index = POSTS.findIndex((r) => r.slug === currentSlug);
  if (index === -1) return POSTS.slice(0, count);
  const next: PostEntry[] = [];
  for (let i = 1; i <= count; i++) {
    next.push(POSTS[(index + i) % POSTS.length]);
  }
  return next;
}
