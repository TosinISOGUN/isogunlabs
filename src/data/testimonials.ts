// Client testimonials shown on the home page and on the matching case study.
// Rules: only real words from a real client who agreed to publish them (collect them on /testimonial/),
// and never edit the meaning. While this list is empty, no testimonial section appears anywhere on the site.
//
// To add one, copy a line from a /testimonial/ submission (it arrives on Telegram and by email):
//   { quote: 'Their words here.', name: 'First Last', role: 'Singer and songwriter', rating: 5, caseSlug: 'gloria-may-byron' }
// caseSlug is optional: it also shows the quote on that project's case study page.

export interface Testimonial {
  quote: string;
  name: string;
  role?: string;
  rating?: number;
  caseSlug?: string;
}

// Both come from Google reviews. Spelling and punctuation are corrected and Gloria's is shortened; the wording and meaning are theirs.
export const testimonials: Testimonial[] = [
  {
    quote:
      'This company has so far been the best, stress free, honest with utmost integrity to deal with. They operate with transparency dealing with their clients, are fast and thorough. It’s been a long time since I’ve worked with a company that was so completely reliable. I recommend them very highly and can assure you that you will not be disappointed! They turn your project into an asset, and one you can be very proud of. So very grateful!',
    name: 'Gloria May Byron',
    role: 'Singer and songwriter',
    rating: 5,
    caseSlug: 'gloria-may-byron',
  },
  {
    quote: 'Exceptional work. Speed, efficiency and quality. Thank you so much for taking your time to improve our website experience.',
    name: 'Kayden',
    rating: 5,
  },
];
