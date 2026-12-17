import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { defaultLocale, locales } from './locales';
import type { PagePath } from './paths';

export function alternatesFor(path: PagePath) {
  return [
    ...locales.map((locale) => ({ hreflang: locale, href: getAbsoluteLocaleUrl(locale, path[locale]) })),
    { hreflang: 'x-default', href: getAbsoluteLocaleUrl(defaultLocale, path[defaultLocale]) },
  ];
}
