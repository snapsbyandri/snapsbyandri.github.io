import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from './locales';

export type PagePath = Record<Locale, string>;

export const homePath: PagePath = { et: '', en: '', ru: '' };

export const albumsPath: PagePath = { et: 'albumid/', en: 'albums/', ru: 'albums/' };

export function albumPath(slug: string): PagePath {
  return {
    et: `${albumsPath.et}${slug}/`,
    en: `${albumsPath.en}${slug}/`,
    ru: `${albumsPath.ru}${slug}/`,
  };
}

export function albumsParam(locale: Locale): string {
  return getRelativeLocaleUrl(locale, albumsPath[locale]).slice(1, -1);
}
