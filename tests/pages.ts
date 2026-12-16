import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

type Locale = 'et' | 'en' | 'ru';

interface Gallery {
  sections: {
    html_id: string;
    desktop_rows: { file: string; alt: Record<Locale, string> }[][];
    mobile_rows: string[][];
  }[];
}

function readYaml(path: string) {
  return load(readFileSync(path, 'utf8'));
}

function strings(locale: Locale) {
  return readYaml(`handoff/i18n/${locale}.yaml`) as Record<string, string>;
}

export const gallery = readYaml('handoff/data/gallery.yaml') as Gallery;

export const pages = [
  { locale: 'et', path: '/', title: 'Andri Jasinski, spordifotograaf', t: strings('et') },
  { locale: 'en', path: '/en/', title: 'Andri Jasinski, sports photographer', t: strings('en') },
  { locale: 'ru', path: '/ru/', title: 'Andri Jasinski, спортивный фотограф', t: strings('ru') },
] as const;
