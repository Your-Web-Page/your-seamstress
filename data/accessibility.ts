import type { LegalSection } from './pages';

/**
 * Accessibility statement copy.
 *
 * The published page lives in the Pages collection; this is the seed copy used
 * for a fresh database and the baseline for new environments. The statement is
 * a normal Content block, edited the same way as Terms and Privacy.
 */
export const ACCESSIBILITY_PAGE = {
  metaTitle: 'Accessibility | Your Seamstress',
  metaDescription:
    'How Your Seamstress makes this website usable for everyone, what is in place, known limitations, and how to get help.',
  lead: 'What we have put in place so the site works for keyboard, screen reader and touch users — and how to tell us when it does not.',
};

export const ACCESSIBILITY_SECTIONS: LegalSection[] = [
  {
    heading: 'Our commitment',
    paragraphs: [
      'The shop should be easy to reach online, too.',
      'Your Seamstress aims to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at AA level for this website. We review new pages and components against those guidelines as they are added, and we fix barriers when someone tells us about them.',
      'This page describes the current site, not a certification. If something here does not work for you, please get in touch so we can put it right or give you the information another way.',
    ],
  },
  {
    heading: 'What is in place',
    paragraphs: ['Built for keyboard, screen reader and small screens.'],
    bullets: [
      'A skip link lets keyboard users jump straight to the main content.',
      'Each page has one main landmark, ordered headings and descriptive link text.',
      'Buttons, links and form fields can be reached and used without a mouse.',
      'Focus is shown clearly on every interactive control.',
      'Form fields keep visible labels, and contact details are also written out as text.',
      'Copy reflows on small screens and remains readable when the browser is zoomed.',
      'Images that carry information have alt text; decorative shapes are hidden from screen readers.',
      'The light and dark themes contain the same content and controls.',
    ],
  },
  {
    heading: 'Known limitations',
    paragraphs: ['Where we still rely on other people.'],
    bullets: [
      'The contact map is an interactive third-party map. The full address, email and phone number are always listed beside it, with a link to open the location in Google Maps.',
      'Google, Facebook and Yelp pages are run by those platforms, so their accessibility is outside our control.',
      'Some photographs and files supplied by customers arrive without descriptions. We add useful alt text where we can before publishing.',
      'We have not commissioned an independent accessibility audit. This statement reflects our own review and current practice.',
    ],
  },
  {
    heading: 'Feedback',
    paragraphs: [
      'Tell us what got in the way.',
      'Name the page and what happened. If you use a screen reader, keyboard or magnification, telling us which browser and assistive technology you use helps us reproduce it.',
      [
        'Email ',
        { macro: 'email' },
        ', call ',
        { macro: 'phone' },
        ', or write to ',
        { macro: 'address' },
        '. We will reply and, where we can, give you the information another way.',
      ],
    ],
  },
  {
    heading: 'Last reviewed',
    paragraphs: [
      'November 2026',
      'This statement covers the public pages at yourseamstress.ca. We will update it when the site changes substantially or when a new barrier is found and resolved.',
    ],
  },
];
