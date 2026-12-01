export const MAJOR_INDIAN_CITIES = [
  'Nagpur',
  'Mumbai',
  'Pune',
  'Bengaluru',
  'Hyderabad',
  'Delhi',
  'Noida',
  'Gurugram',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
];

export const NAGPUR_REGION_LOCATIONS = [
  'Kamptee',
  'Hingna',
  'Butibori',
  'Kalmeshwar',
  'Katol',
  'Saoner',
  'Ramtek',
  'Parseoni',
  'Mauda',
  'Kuhi',
  'Umred',
  'Bhiwapur',
  'Narkhed',
  'Kanhan',
  'Koradi',
  'Khaparkheda',
  'Wadi',
  'Wanadongri',
  'Digdoh',
  'Besa',
  'Beltarodi',
  'Hudkeshwar',
  'Nari',
  'Zingabai Takli',
  'Gondkhairi',
  'Bazargaon',
  'Kondhali',
  'Jamb',
  'Takalghat',
  'Bela',
];

export const INDIAN_CITIES = [...MAJOR_INDIAN_CITIES, ...NAGPUR_REGION_LOCATIONS];

export const PROPERTY_TYPES = [
  'Apartment',
  'Flat',
  'Independent House',
  'Villa',
  'PG',
  'Hostel',
  'Studio Apartment',
  'Commercial Space',
];

export const RENTAL_PREFERENCES = [
  'Bachelor Friendly',
  'Family Friendly',
  'Girls PG',
  'Boys PG',
  'Furnished',
  'Semi-Furnished',
  'Unfurnished',
  'Pet Friendly',
  'Parking Available',
];

export const FURNISHING_OPTIONS = ['Furnished', 'Semi-Furnished', 'Unfurnished'];

export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export const EMAIL_REGEX =
  /^[A-Z0-9_%+-]+(?:\.[A-Z0-9_%+-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?\.)+[A-Z]{2,}$/i;

export const INDIAN_DATE_REGEX = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;

export function formatINR(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function formatMonthlyRent(value) {
  return `${formatINR(value)}/month`;
}

export function getTodayISODate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatTodayIN() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatInputDateToIN(isoDate) {
  if (!isoDate) {
    return '';
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(isoDate)) {
    return isoDate;
  }
  const parts = isoDate.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return isoDate;
}

export function parseDateToLocalMidnight(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return null;

  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parts = trimmed.split('-').map(Number);
    [year, month, day] = parts;
  } else if (INDIAN_DATE_REGEX.test(trimmed)) {
    const parts = trimmed.split('/').map(Number);
    [day, month, year] = parts;
  } else {
    return null;
  }

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

export function isValidIndianDate(value) {
  const trimmed = String(value || '').trim();
  return INDIAN_DATE_REGEX.test(trimmed) && Boolean(parseDateToLocalMidnight(trimmed));
}

export function isPastDate(value) {
  const parsed = parseDateToLocalMidnight(value);
  if (!parsed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parsed.getTime() < today.getTime();
}

export function hasMinTrimmedLength(value, minLength = 1) {
  return String(value || '').trim().length >= minLength;
}

export function formatCityName(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!cleaned) return '';
  if (cleaned === cleaned.toLowerCase()) {
    return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
  }
  return cleaned;
}

export function isValidCityName(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/\s+/g, ' ');
  return cleaned.length >= 2 && /[A-Za-z]/.test(cleaned);
}


