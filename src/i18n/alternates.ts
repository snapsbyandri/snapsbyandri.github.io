import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, locales } from './locales';

export const alternates = [
  ...locales.map((locale) => ({ hreflang: locale, href: getAbsoluteLocaleUrl(locale, '') })),
  { hreflang: 'x-default', href: getAbsoluteLocaleUrl(defaultLocale, '') },
];
