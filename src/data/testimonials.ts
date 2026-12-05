// Client testimonials shown on the home page and on the matching case study.
// Rules: only real words from a real client who agreed to publish them (collect them on /testimonial/),
// and never edit the meaning. While this list is empty, no testimonial section appears anywhere on the site.
//
// To add one, copy a line from a /testimonial/ submission (it arrives on Telegram and by email):
//   { quote: 'Their words here.', phrase: 'words here', name: 'First Last', role: 'Singer and songwriter', rating: 5, caseSlug: 'gloria-may-byron' }
// caseSlug is optional: it also shows the quote on that project's case study page.

export interface Testimonial {
  quote: string;
  /** A short phrase copied word for word from the quote, shown large. */
  phrase: string;
  name: string;
  role?: string;
  rating?: number;
  caseSlug?: string;
}

// Joshua's came through /testimonial/; the other two are Google reviews. Spelling and punctuation are corrected, Joshua’s refers to the company rather than its founder, and
// Gloria's is shortened; the wording and meaning are theirs.
export const testimonials: Testimonial[] = [
  {
    quote:
      'It was a very pleasurable experience. I approached Isogun Labs for help with my website. Not only did they deliver well above my expectations, they worked very fast and with a level of humility and personability that is incredibly rare in online business/digital services. It is clear they are very skilled and I would highly recommend their expertise to my friends or anyone looking for quality web design.',
    phrase: 'well above my expectations',
    name: 'Joshua Lindenblatt',
    role: 'Artist and graphic designer',
    rating: 5,
    caseSlug: 'joshua-lindenblatt',
  },
  {
    quote:
      'This company has so far been the best, stress free, honest with utmost integrity to deal with. They operate with transparency dealing with their clients, are fast and thorough. It’s been a long time since I’ve worked with a company that was so completely reliable. I recommend them very highly and can assure you that you will not be disappointed! They turn your project into an asset, and one you can be very proud of. So very grateful!',
    phrase: 'turn your project into an asset',
    name: 'Gloria May Byron',
    role: 'Singer and songwriter',
    rating: 5,
    caseSlug: 'gloria-may-byron',
  },
  {
    quote: 'Exceptional work. Speed, efficiency and quality. Thank you so much for taking your time to improve our website experience.',
    phrase: 'Speed, efficiency and quality',
    name: 'Kayden',
    role: 'Business owner',
    rating: 5,
  },
];
