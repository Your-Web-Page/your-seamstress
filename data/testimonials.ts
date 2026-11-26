export interface Testimonial {
  id: string;
  quote: string;
  authorName: string;
  roleAndCompany: string;
  location: string;
  approved: boolean;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    quote:
      'I had my cultural outfit altered at Your Seamstress. The length and cuff button were adjusted perfectly now it fits just right. Excellent, precise tailoring.',
    authorName: 'Muhammad Fayyaz',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '2',
    quote:
      'Great service. Very professional. Wonderful people. Excellent eye for detail. Did quality alterations very fast!!!',
    authorName: 'Lisa M Blanchard',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '3',
    quote:
      'I called last minute and she was able to book me in to alter my ball dress gown. Very professional and understandable and the dress was ready to pick up by end of day. Thank you so much!',
    authorName: 'Shanti',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '4',
    quote:
      'Got an abaya altered here and couldn’t be happier. She shortened it by about 3 inches and did it so neatly.',
    authorName: 'Omair Imtiaz',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '5',
    quote:
      'You have stitched my clothes very well, thank you Sana. Really you are a very good professional tailor.',
    authorName: 'Saima Zeba Qadri',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '6',
    quote:
      'Had a dress made here and it was done professionally. Exceptional work - highly recommend.',
    authorName: 'Khadija Mohamed',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '7',
    quote:
      'I took my work skirt in to be hemmed up. Not only did Sana do an amazing job, she had it completed ahead of time. I would highly recommend her. I will be taking other items in for sure.',
    authorName: 'Michelle',
    roleAndCompany: 'Google review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '8',
    quote:
      'Such amazing service! I came in with my prom dress last minute and she got it fully done in an hour. But the work wasn’t rushed and the dress was hemmed and altered perfectly. I couldn’t have asked for it to be done better.',
    authorName: 'Callie P.',
    roleAndCompany: 'Yelp review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '9',
    quote:
      'I cannot say enough good things about this place. She did my daughter’s prom dress in a pinch. Very friendly and very professional. Absolutely the place to go.',
    authorName: 'David Whitlock',
    roleAndCompany: 'Facebook review',
    location: 'Charlottetown, PE',
    approved: true,
  },
  {
    id: '10',
    quote:
      'Absolutely recommend! Dropped off my daughter’s prom dress for hemming and it was ready the next day. Price was very reasonable.',
    authorName: 'Shannon Hutton MacQuarrie',
    roleAndCompany: 'Facebook review',
    location: 'Charlottetown, PE',
    approved: true,
  },
];

export function getApprovedTestimonials(): Testimonial[] {
  return TESTIMONIALS.filter((item) => item.approved);
}
