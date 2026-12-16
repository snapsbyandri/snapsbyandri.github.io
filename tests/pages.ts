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
  {
    locale: 'et',
    path: '/',
    title: 'Andri Jasinski, spordifotograaf Tallinnas ja Tartus',
    description:
      'Spordifotograaf Tallinnas, Tartus, Riias ja Helsingis. Poks, võitlussport, ameerika jalgpall ja teised alad. Saada kuupäev ja koht, hinna saadan vastu.',
    previewTitle: 'Andri Jasinski, spordifotograaf',
    t: strings('et'),
  },
  {
    locale: 'en',
    path: '/en/',
    title: 'Andri Jasinski, sports photographer in Tallinn, Riga, Helsinki',
    description:
      "Sports photographer in Tallinn, Tartu, Riga and Helsinki. Boxing, combat sports, American football and more. Send the date and venue, I'll send a quote.",
    previewTitle: 'Andri Jasinski, sports photographer',
    t: strings('en'),
  },
  {
    locale: 'ru',
    path: '/ru/',
    title: 'Andri Jasinski, спортивный фотограф в Таллинне, Тарту и Риге',
    description:
      'Спортивный фотограф в Таллинне, Тарту, Риге и Хельсинки. Бокс, единоборства, американский футбол и другие виды спорта. Пришли дату и место, я пришлю цену.',
    previewTitle: 'Andri Jasinski, спортивный фотограф',
    t: strings('ru'),
  },
] as const;
