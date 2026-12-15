import { defineConfig, fontProviders } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/locales';

const subsets: [string, ...string[]] = ['latin', 'latin-ext', 'cyrillic'];

export default defineConfig({
  site: 'https://snapsbyandri.github.io',
  i18n: {
    defaultLocale,
    locales: [...locales],
    routing: { prefixDefaultLocale: false },
  },
  fonts: [
    {
      name: 'Cormorant Garamond',
      cssVariable: '--font-serif',
      provider: fontProviders.google(),
      weights: [500],
      styles: ['normal', 'italic'],
      subsets,
      fallbacks: ['serif'],
    },
    {
      name: 'Roboto Mono',
      cssVariable: '--font-mono',
      provider: fontProviders.google(),
      weights: [400, 500],
      styles: ['normal'],
      subsets,
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
