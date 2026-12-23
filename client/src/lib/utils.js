export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const STYLE_LABELS = {
  realism: 'Realism',
  blackwork: 'Blackwork',
  'fine-line': 'Fine line',
  traditional: 'Traditional',
  'neo-traditional': 'Neo-traditional',
  japanese: 'Japanese',
  geometric: 'Geometric',
  lettering: 'Lettering',
  watercolor: 'Watercolor',
  'cover-up': 'Cover-up',
  other: 'Other',
};

export const STYLES = Object.keys(STYLE_LABELS);

export const SIZE_OPTIONS = [
  { value: 'small', label: 'Small (up to 8 cm)' },
  { value: 'medium', label: 'Medium (8 to 15 cm)' },
  { value: 'large', label: 'Large (15 to 30 cm)' },
  { value: 'extra-large', label: 'Extra large (sleeve, back, etc.)' },
];

export const money = (amount, currency = 'USD') => {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

export const durationLabel = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h} hr${h > 1 ? 's' : ''}`;
};
