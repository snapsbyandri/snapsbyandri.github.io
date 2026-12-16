import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { alternates } from '../i18n/alternates';
import { locales } from '../i18n/locales';

export function GET() {
  const links = alternates
    .map(({ hreflang, href }) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
    .join('');
  const urls = locales
    .map((locale) => `<url><loc>${getAbsoluteLocaleUrl(locale, '')}</loc>${links}</url>`)
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
  );
}
