import { existsSync, readdirSync, readFileSync } from 'node:fs';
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
  return {
    ...(readYaml(`src/i18n/${locale}.yaml`) as Record<string, string>),
    ...(readYaml(`src/i18n/${locale}.albums.yaml`) as Record<string, string>),
  };
}

export const gallery = readYaml('src/data/gallery.yaml') as Gallery;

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

export const albumPages = [
  { locale: 'et', path: '/albumid/', t: strings('et') },
  { locale: 'en', path: '/en/albums/', t: strings('en') },
  { locale: 'ru', path: '/ru/albums/', t: strings('ru') },
] as const;

interface AlbumFile {
  title: string;
  date: string;
  venue: string;
  city: string;
  cover?: string | null;
  media?: { outlet: string; title: string; url: string }[] | null;
}

function readAlbum(slug: string) {
  const folder = `src/content/albums/${slug}`;
  const album = readYaml(`${folder}/index.yaml`) as AlbumFile;
  const captionsPath = `${folder}/captions.yaml`;
  const captions = existsSync(captionsPath) ? readYaml(captionsPath) : {};
  return {
    ...album,
    slug,
    isoDate: album.date,
    date: album.date.split('-').reverse().join('.'),
    media: album.media ?? [],
    captions: captions as Record<string, Partial<Record<Locale, string | null>> | null>,
    files: readdirSync(folder)
      .filter((file) => /^[^.].*\.(jpe?g|JPE?G)$/.test(file))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
  };
}

export const albums = readdirSync('src/content/albums', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => readAlbum(name))
  .filter(({ files }) => files.length > 0)
  .sort((a, b) => b.isoDate.localeCompare(a.isoDate) || a.slug.localeCompare(b.slug))
  .map((album, index) => ({ ...album, number: String(index + 1).padStart(2, '0') }));
