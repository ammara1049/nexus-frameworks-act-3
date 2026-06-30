export const locales = [
  'es',
  'en',
  'fr',
  'it',
  'de',
];

export const defaultLocale = 'es';

export function isValidLocale(locale) {
  return locales.includes(locale);
}

export function normalizeLocale(locale) {
  if (
    typeof locale === 'string' &&
    isValidLocale(locale.toLowerCase())
  ) {
    return locale.toLowerCase();
  }

  return defaultLocale;
}

export const localeNames = {
  es: 'Español',
  en: 'English',
  fr: 'Français',
  it: 'Italiano',
  de: 'Deutsch',
};