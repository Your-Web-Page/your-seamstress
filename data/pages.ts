export interface ProcessStage {
  number: string;
  title: string;
  whatHappens: string;
  whatWeNeed: string;
  whatYouGet: string;
}

export interface ValueCard {
  number: string;
  title: string;
  description: string;
}

export interface SectorItem {
  number: string;
  title: string;
  description: string;
}

export interface RegionTier {
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const HOME_PROCESS_STEPS = [
  {
    number: '01',
    title: 'Consultation',
    description: 'Try the piece on and talk through the fit, the timeline and the quote.',
  },
  {
    number: '02',
    title: 'Measure and fit',
    description: 'We pin and measure with the shoes and undergarments you will wear.',
  },
  {
    number: '03',
    title: 'Craftsmanship',
    description: 'Careful stitching, pressing and checks against your fitting notes.',
  },
  {
    number: '04',
    title: 'Final fitting',
    description: 'One last try-on, then home with care notes for the fabric.',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: '01',
    title: 'Consultation',
    whatHappens:
      'You try the piece on and we talk through how it should feel and look. We look at the seams, lining and fabric, agree what needs changing, and give you a quote and pickup date before any work begins.',
    whatWeNeed:
      'The garment, the shoes and undergarments you plan to wear with it, and any photos or references that show the fit you want.',
    whatYouGet:
      'A clear quote, a timeline and a fitting plan. Nothing is cut until you are comfortable with all three.',
  },
  {
    number: '02',
    title: 'Measure and fit',
    whatHappens:
      'We pin and mark the adjustments with the piece on, checking how it sits when you stand, sit and move. For custom work, we take a full set of measurements and may build a test bodice or pattern first.',
    whatWeNeed:
      'Time to try the piece on more than once, and an honest note about any area that feels tight, loose or uncomfortable.',
    whatYouGet:
      'Fitting notes we work from, and a realistic idea of how the finished piece will sit.',
  },
  {
    number: '03',
    title: 'Craftsmanship',
    whatHappens:
      'The alterations or construction are completed with careful stitching and pressing. Structured pieces are worked in stages so the shape stays balanced, and embroidery designs are approved before production starts.',
    whatWeNeed:
      'A quick reply if we have a question about the fit or design, and approval of embroidery artwork before we stitch.',
    whatYouGet:
      'Work checked against the fitting notes, with the seams, hem and finish inspected before you see it again.',
  },
  {
    number: '04',
    title: 'Final fitting',
    whatHappens:
      'Try the piece on once more. We check comfort, movement and the finished length, make any small final adjustment, then press and pack it. You leave with care notes for the fabric.',
    whatWeNeed:
      'The shoes you will wear with the piece, and time for a final try-on.',
    whatYouGet:
      'A finished piece that fits, plus simple instructions for storing and cleaning it.',
  },
];

export const ABOUT_VALUES: ValueCard[] = [
  {
    number: '01',
    title: 'Excellence',
    description:
      'We are committed to the highest quality workmanship in every project, whether it is a simple hem or a fully custom gown.',
  },
  {
    number: '02',
    title: 'Passion',
    description:
      'A love for the craft drives us to keep improving, solve fitting problems properly and exceed what you expected.',
  },
  {
    number: '03',
    title: 'Dedication',
    description:
      'Every appointment gets our full attention. That is why we work by appointment only, with time set aside for you.',
  },
  {
    number: '04',
    title: 'Community',
    description:
      'We build lasting relationships with customers through trust, clear communication and work that speaks for itself.',
  },
];

export const REGION_TIERS: RegionTier[] = [
  {
    number: '01',
    title: 'At the workroom',
    subtitle: '44 Beach Grove Road, Charlottetown',
    description:
      'Fittings, consultations and pickups happen at the workroom by appointment, 9 AM to 8 PM daily. Book ahead so the time is yours.',
  },
  {
    number: '02',
    title: 'Local pickup and delivery',
    subtitle: 'Charlottetown and surrounding area',
    description:
      'If getting to the workroom is difficult, ask about local pickup and delivery when you book. We will confirm what is possible for your piece and timeline.',
  },
  {
    number: '03',
    title: 'Canada-wide embroidery',
    subtitle: 'Shipping from Prince Edward Island',
    description:
      'Embroidery orders can be shipped anywhere in Canada. We confirm the quote, production date and shipping details before the order begins.',
  },
];

export const SECTORS: SectorItem[] = [
  {
    number: '01',
    title: 'Brides',
    description:
      'Bridal gown alterations and custom bridalwear, fitted over several appointments so the dress feels right through the ceremony and reception.',
  },
  {
    number: '02',
    title: 'Professionals',
    description:
      'Workwear, suits, skirts and trousers adjusted so they sit cleanly through a full day at the office or on site.',
  },
  {
    number: '03',
    title: 'Fashion enthusiasts',
    description:
      'A favourite piece that never quite fit, or a design you have pictured but cannot buy off the rack.',
  },
  {
    number: '04',
    title: 'Corporate teams',
    description:
      'Logo embroidery on uniforms, caps, shirts, hoodies and aprons, with consistent placement across every item.',
  },
  {
    number: '05',
    title: 'Gift givers',
    description:
      'Monograms and personal designs on towels, napkins, bags and keepsakes, with a quote inside 48 hours.',
  },
  {
    number: '06',
    title: 'Home and upholstery',
    description:
      'Cushions, linens, chair covers and window treatments finished to fit the space rather than the nearest standard size.',
  },
];

export const REMOTE_PRACTICES: ValueCard[] = [
  {
    number: '01',
    title: 'Book ahead',
    description:
      'Appointments only, 9 AM to 8 PM daily. One to two weeks ahead is ideal for special occasions and fixed dates.',
  },
  {
    number: '02',
    title: 'Bring the right pieces',
    description:
      'The garment, the shoes and the undergarments you plan to wear with it. That is how the final length and fit are decided.',
  },
  {
    number: '03',
    title: 'Start with a consultation',
    description:
      'Every service begins with a conversation about fit, fabric and timeline, followed by a clear quote before work starts.',
  },
  {
    number: '04',
    title: 'Leave with a plan',
    description:
      'You will know what is being changed, what the quote covers and when it will be ready. No surprises at pickup.',
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: '1. Who we are',
    paragraphs: [
      'This website is operated by Your Seamstress, an independent tailoring and embroidery workroom in Charlottetown, Prince Edward Island, Canada.',
      'This Privacy Policy explains how we collect, use, disclose and safeguard personal information in accordance with Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA) and applicable provincial privacy law.',
    ],
  },
  {
    heading: '2. Information we collect',
    bullets: [
      'Information you provide when booking or enquiring: your name, phone number, email address, garment or project details, measurements, fitting notes and appointment preferences.',
      'Payment information, which is processed securely by our payment providers. We do not store full card numbers ourselves.',
      'Communication records, such as emails, messages and notes from appointments, used to deliver and follow up on your service.',
      'Basic technical data, such as server logs and request timestamps, used for site security, reliability and spam prevention.',
    ],
  },
  {
    heading: '3. How we use personal information',
    paragraphs: [
      'We use personal information to schedule and manage appointments, provide tailoring and embroidery services, communicate about your project, process payments, maintain business and tax records, and keep the website secure.',
      'We do not sell, rent or trade your personal information to third parties.',
    ],
  },
  {
    heading: '4. Cookies and tracking',
    bullets: [
      'Essential cookies keep the website working, including forms and security features.',
      'Analytics cookies, where enabled, help us understand how visitors use the site.',
      'We do not use third-party advertising cookies on this website.',
      'You can control or clear cookies through your browser settings.',
    ],
  },
  {
    heading: '5. Sharing with service providers',
    paragraphs: [
      'We share personal information only with trusted providers that help us operate our workroom and website, such as payment processors, shipping providers, email delivery and hosting. They act on our behalf and only for the purposes we specify.',
      'We may also disclose information where required by Canadian law or to protect our legal rights.',
    ],
  },
  {
    heading: '6. Retention and safeguards',
    paragraphs: [
      'We keep customer information for as long as needed to provide the service, comply with tax and business records requirements, resolve disputes and enforce agreements. Customer records are typically retained for seven years after the last service interaction.',
      'We use reasonable administrative, technical and physical safeguards to protect personal information. No method of transmission or storage is completely secure, but we work to limit access to those who need it.',
    ],
  },
  {
    heading: '7. Your rights',
    paragraphs: [
      'You may request access to the personal information we hold about you, ask us to correct inaccuracies, request deletion subject to legal requirements, ask for a copy in a commonly used format, or withdraw consent for non-essential communications.',
      'To make a request, contact us using the details below. We may need to verify your identity before acting.',
    ],
  },
  {
    heading: '8. Privacy contact',
    paragraphs: [
      'For privacy questions or requests, email info@yourseamstress.ca, call 902-315-3691, or write to 44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5.',
    ],
  },
  {
    heading: '9. Updates to this policy',
    paragraphs: [
      'We may update this Privacy Policy to reflect changes in our practices or the law. The current version will always be posted on this page with its updated date.',
    ],
  },
];

export const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: '1. Acceptance of terms',
    paragraphs: [
      'These Terms of Service govern your use of this website and the tailoring and embroidery services provided by Your Seamstress in Charlottetown, Prince Edward Island. By using the site or booking a service, you agree to these terms.',
    ],
  },
  {
    heading: '2. Appointments',
    bullets: [
      'All services are by appointment only, during business hours of 9 AM to 8 PM daily.',
      'Book at least 24 hours ahead where possible. For weddings, proms and other fixed dates, one to two weeks is recommended.',
      'Please give at least 24 hours notice to cancel or reschedule. Late cancellations may incur a fee.',
      'Late arrivals may need to be rescheduled so other appointments are not delayed.',
    ],
  },
  {
    heading: '3. Quotes and payment',
    bullets: [
      'Quotes are prepared after consultation and depend on the garment, fabric, complexity and work required. We confirm the quote before work begins. There is no appointment or consultation fee.',
      'Payment is due when the service is complete unless we agree otherwise in writing.',
      'We accept cash, credit cards (Visa, MasterCard, American Express) and e-transfers.',
      'New embroidery artwork requires a one-time digitizing fee, which is included in your quote.',
    ],
  },
  {
    heading: '4. Tailoring terms',
    bullets: [
      'Complex alterations may require more than one fitting. Standard fittings are included in the quote.',
      'We take great care, but we are not responsible for fabric shrinkage, colour bleeding, weakened fabric or pre-existing damage that shows up during normal alteration work.',
      'Standard turnaround is three to seven days. Rush work may be available when the schedule allows; we will confirm the timing before work begins.',
      'Please collect finished items within 30 days of completion; long-term storage may not be available.',
    ],
  },
  {
    heading: '5. Embroidery terms',
    bullets: [
      'All designs must be approved before production begins. Changes after approval may require a new quote.',
      'We match thread colours as closely as possible, but exact matches cannot be guaranteed because of thread availability and fabric variation.',
      'High-resolution artwork produces the best result. Low-quality images may limit the finished detail.',
      'We may decline an order that does not meet our quality standards or cannot be produced properly.',
    ],
  },
  {
    heading: '6. Workmanship and liability',
    paragraphs: [
      'We stand behind our workmanship and will correct mistakes in the work at no additional charge. Liability is limited to the value of the service provided.',
      'We are not liable for consequential, indirect or special damages, loss of business or profits, the sentimental value of an item, or pre-existing damage or defects in a garment.',
    ],
  },
  {
    heading: '7. Cancellations and refunds',
    bullets: [
      'Services may be cancelled up to 24 hours before the appointment without penalty. Later cancellations may be charged for work already completed.',
      'Once work has begun, cancellations may be charged for the work completed.',
      'Refunds are available for services not yet started. Custom embroidery and tailoring work is non-refundable once production begins because it is made specifically for you.',
    ],
  },
  {
    heading: '8. Governing law',
    paragraphs: [
      'These terms and any dispute arising from your use of the website or services are governed by the laws of Prince Edward Island and the applicable federal laws of Canada.',
    ],
  },
  {
    heading: '9. Contact',
    paragraphs: [
      'Questions about these terms can be sent to info@yourseamstress.ca, by phone at 902-315-3691, or by mail to 44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5.',
    ],
  },
];
