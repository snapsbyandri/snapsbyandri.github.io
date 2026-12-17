import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { getAlbums } from '../data/albums';
import { alternatesFor } from '../i18n/alternates';
import { locales } from '../i18n/locales';
import { albumPath, albumsPath, homePath, type PagePath } from '../i18n/paths';

function urlsFor(path: PagePath) {
  const links = alternatesFor(path)
    .map(({ hreflang, href }) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
    .join('');
  return locales
    .map((locale) => `<url><loc>${getAbsoluteLocaleUrl(locale, path[locale])}</loc>${links}</url>`)
    .join('');
}

export async function GET() {
  const albums = await getAlbums();
  const urls = [homePath, albumsPath, ...albums.map(({ slug }) => albumPath(slug))].map(urlsFor).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
  );
}
