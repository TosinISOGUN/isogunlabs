// Concept landing pages: invented brands built to show what one strong idea can do on a single page.
// Copied from ISOGUNLABS_STUDIO/showcase_landing_pages by scripts/sync-concepts.mjs into public/concepts/<slug>/.
// Thumbnails live in public/assets/concepts/<slug>-480.webp and -960.webp.
// trade and effect are keys into the translations in src/i18n/concepts.ts. Newest first.

export interface Concept { slug: string; folder: string; name: string; city: string; trade: string; effect: string }

export const concepts: Concept[] = [
  { slug: 'slubline', folder: '33-slubline', name: 'Slubline Window Workroom', city: 'Savannah', trade: 'curtains', effect: 'curtains' },
  { slug: 'quarterjewel', folder: '32-quarterjewel', name: 'Quarterjewel Watch Repair', city: 'Providence', trade: 'watch', effect: 'loupe' },
  { slug: 'faintlight-sky', folder: '31-faintlight-sky', name: 'Faintlight Sky Tours', city: 'Torrey, Utah', trade: 'sky', effect: 'stars' },
  { slug: 'hollowmere-clay', folder: '30-hollowmere-clay', name: 'Hollowmere Clay Studio', city: 'Asheville', trade: 'pottery', effect: 'wheel' },
  { slug: 'sharp-sunday', folder: '29-sharp-sunday', name: 'Sharp Sunday Barbershop', city: 'Atlanta', trade: 'barber', effect: 'clippers' },
  { slug: 'runout-records', folder: '28-runout-records', name: 'Runout Records', city: 'Detroit', trade: 'records', effect: 'vinyl' },
  { slug: 'ninth-hour-ramen', folder: '27-ninth-hour-ramen', name: 'Ninth Hour Ramen', city: 'Fitzroy', trade: 'ramen', effect: 'bowl' },
  { slug: 'mirrorline-detailing', folder: '26-mirrorline-detailing', name: 'Mirrorline', city: 'Leeds', trade: 'detailing', effect: 'wash' },
  { slug: 'marrowgate', folder: '25-marrowgate', name: 'Marrowgate', city: 'London', trade: 'tailor', effect: 'cloth' },
  { slug: 'big-tuppence', folder: '24-big-tuppence', name: 'Big Tuppence', city: 'Austin', trade: 'burgers', effect: 'smash' },
  { slug: 'silverfen-studio', folder: '23-silverfen-studio', name: 'Silverfen Studio', city: 'Edinburgh', trade: 'photo', effect: 'shoot' },
  { slug: 'stemhollow', folder: 'stage-02-stemhollow', name: 'Stemhollow', city: 'Porto', trade: 'florist', effect: 'bouquet' },
  { slug: 'ottermoor', folder: 'stage-01-ottermoor', name: 'Ottermoor', city: 'Antwerp', trade: 'clothing', effect: 'rail' },
  { slug: 'amberfold-homes', folder: '21-amberfold-homes', name: 'Amberfold Homes', city: 'Columbus, Ohio', trade: 'relocation', effect: 'dusk' },
  { slug: 'rimeway-dental', folder: '20-rimeway-dental', name: 'Rimeway Dental', city: 'Burlington, Vermont', trade: 'dental', effect: 'cubes' },
  { slug: 'halfshaft-garage', folder: '19-halfshaft-garage', name: 'Halfshaft Garage', city: 'Halifax', trade: 'garage', effect: 'road' },
  { slug: 'furnace-row-barbell', folder: '18-furnace-row-barbell', name: 'Furnace Row Barbell', city: 'Pueblo, Colorado', trade: 'gym', effect: 'videotype' },
  { slug: 'mosswick-landscapes', folder: '17-mosswick-landscapes', name: 'Mosswick Landscapes', city: 'Olympia', trade: 'landscaping', effect: 'grow' },
  { slug: 'huewater-colour', folder: '16-huewater-colour', name: 'Huewater Colour Studio', city: 'Fremantle', trade: 'colour', effect: 'bloom' },
  { slug: 'sloe-and-silk', folder: '15-sloe-and-silk', name: 'Sloe and Silk', city: 'Portland, Maine', trade: 'salonspa', effect: 'cards' },
  { slug: 'plumbline-clinic', folder: '14-plumbline-clinic', name: 'Plumbline Pain and Injury', city: 'Bristol', trade: 'pain', effect: 'hotspots' },
  { slug: 'northpace-therapy', folder: '13-northpace-therapy', name: 'Northpace Sports Therapy', city: 'Leeds', trade: 'sports', effect: 'marquee' },
  { slug: 'kilnfield-roofing', folder: '12-kilnfield-roofing', name: 'Kilnfield Roofing', city: 'Santa Fe', trade: 'roofing', effect: 'parallax' },
  { slug: 'longshore-physio', folder: '11-longshore-physio', name: 'Longshore Physio', city: 'Tramore', trade: 'physio', effect: 'swim' },
  { slug: 'tideturn-physio', folder: '10-tideturn-physio', name: 'Tideturn Physio', city: 'Dún Laoghaire', trade: 'physio', effect: 'booklet' },
  { slug: 'glasshall', folder: '09-glasshall', name: 'Glasshall Strength Club', city: 'London', trade: 'gym', effect: 'shatter' },
  { slug: 'meadowcomb', folder: '08-meadowcomb', name: 'Meadowcomb Day Spa', city: 'Edinburgh', trade: 'spa', effect: 'pour' },
  { slug: 'pale-mint-dental', folder: '07-pale-mint-dental', name: 'Pale Mint Dental', city: 'Bristol', trade: 'dental', effect: 'lens' },
  { slug: 'cedar-and-needle', folder: '06-cedar-and-needle', name: 'Cedar and Needle', city: 'Victoria', trade: 'acupuncture', effect: 'follow' },
  { slug: 'rainlight-garage', folder: '05-rainlight-garage', name: 'Rainlight Garage', city: 'Portland', trade: 'garage', effect: 'ripple' },
  { slug: 'ridgeline-slate', folder: '04-ridgeline-slate', name: 'Ridgeline and Slate Roofing', city: 'Tulsa', trade: 'roofing', effect: 'rain' },
  { slug: 'saltwind-cuts', folder: '03-saltwind-cuts', name: 'Saltwind Cuts', city: 'Fremantle', trade: 'salon', effect: 'trail' },
  { slug: 'lisse-atelier', folder: '02-lisse-atelier', name: 'Lisse Atelier', city: 'Melbourne', trade: 'extensions', effect: 'silk' },
  { slug: 'axial-row', folder: '01-axial-row', name: 'Axial Row Chiropractic', city: 'Denver', trade: 'chiro', effect: 'xray' },
];
