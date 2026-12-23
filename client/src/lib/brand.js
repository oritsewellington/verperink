// Change the brand in ONE place. (The server has a matching BRAND_NAME env for emails.)
export const brand = {
  name: 'Vesper Ink',
  tagline: 'Custom tattoo art, drawn by hand.',
  description:
    'Custom tattoo artist in the United States. Browse the portfolio, chat live, and book your consultation or session online.',
  // Shown in the navbar logo as the italic script word
  script: 'Ink',
  firstWord: 'Vesper',
};

export const SITE_URL = import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
