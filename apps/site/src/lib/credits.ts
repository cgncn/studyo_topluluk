/**
 * Who made each picture on the site (Çağan, 11/12/2026: every image and piece of content shows
 * its maker). One entry per file in src/assets/gorseller/; ArtSlot prints it in a small glass
 * caption with a link to the source. A test fails when a file has no entry, so no picture goes
 * live without its credit. The same list is kept in docs/site-gorseller.md ("Görsel künyesi").
 */
export interface Credit {
  /** the maker's name as they publish it */
  author: string;
  /** where the picture comes from: Unsplash, Pexels, Stüdyo, ... */
  source: string;
  /** the picture's own page at the source */
  url: string;
  /** licence, e.g. "Unsplash Lisansı" */
  license: string;
}

export const CREDITS: Record<string, Credit> = {
  'hero-eskisehir': {
    author: 'Furkan Çoban',
    source: 'Pexels',
    url: 'https://www.pexels.com/photo/17326020/',
    license: 'Pexels Lisansı',
  },
  'hero-eskisehir-mobil': {
    author: 'Doğukan Kıralı',
    source: 'Pexels',
    url: 'https://www.pexels.com/photo/38772798/',
    license: 'Pexels Lisansı',
  },
  'footer-manzara-mobil': {
    author: 'Berna',
    source: 'Pexels',
    url: 'https://www.pexels.com/photo/18344872/',
    license: 'Pexels Lisansı',
  },
  'footer-manzara': {
    author: 'Erdem GÖRAL',
    source: 'Unsplash',
    url: 'https://unsplash.com/photos/green-trees-near-body-of-water-during-daytime-MILIgDnoVRs',
    license: 'Unsplash Lisansı',
  },
  'giris-arka': {
    author: 'FİU',
    source: 'Pexels',
    url: 'https://www.pexels.com/photo/32576943/',
    license: 'Pexels Lisansı',
  },
};

/** The credit of a slot; template slots (girisim-<ad>-kapak) are looked up by their full name. */
export const creditOf = (name: string): Credit | undefined => CREDITS[name];
