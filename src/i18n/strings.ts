import { load } from 'js-yaml';
import type { Locale } from './locales';
import en from './en.yaml?raw';
import enAlbums from './en.albums.yaml?raw';
import et from './et.yaml?raw';
import etAlbums from './et.albums.yaml?raw';
import ru from './ru.yaml?raw';
import ruAlbums from './ru.albums.yaml?raw';

type CopyKey =
  | 'nav_before'
  | 'nav_now'
  | 'nav_after'
  | 'nav_contact'
  | 'nav_home'
  | 'nav_albums'
  | 'label'
  | 'hero_text'
  | 'intro'
  | 'before_title'
  | 'before_caption'
  | 'now_title'
  | 'now_caption'
  | 'after_title'
  | 'after_caption'
  | 'service_title'
  | 'service_sports_label'
  | 'service_sports'
  | 'service_area_label'
  | 'service_area'
  | 'service_photos_label'
  | 'service_photos'
  | 'service_usage_label'
  | 'service_usage'
  | 'contact_title_html'
  | 'contact_offer'
  | 'contact_credits'
  | 'lightbox_close'
  | 'lightbox_swipe'
  | 'albums_title'
  | 'events_count'
  | 'photos_count'
  | 'back'
  | 'next'
  | 'media_heading'
  | 'media_card';

// The YAML files hold the page copy. Labels, search texts and other service strings go here.
const additions = {
  et: {
    preview_title: 'Andri Jasinski, spordifotograaf',
    search_title: 'Andri Jasinski, spordifotograaf Tallinnas ja Tartus',
    search_description:
      'Spordifotograaf Tallinnas, Tartus, Riias ja Helsingis. Poks, võitlussport, ameerika jalgpall ja teised alad. Saada kuupäev ja koht, hinna saadan vastu.',
    nav_label: 'Peamenüü',
    languages_label: 'Keel',
    lightbox_previous: 'eelmine foto',
    lightbox_next: 'järgmine foto',
    portfolio: 'kogu portfoolio',
    photo: 'foto',
    sports_photos: 'spordifotod',
  },
  en: {
    preview_title: 'Andri Jasinski, sports photographer',
    search_title: 'Andri Jasinski, sports photographer in Tallinn, Riga, Helsinki',
    search_description:
      "Sports photographer in Tallinn, Tartu, Riga and Helsinki. Boxing, combat sports, American football and more. Send the date and venue, I'll send a quote.",
    nav_label: 'Main menu',
    languages_label: 'Language',
    lightbox_previous: 'previous photo',
    lightbox_next: 'next photo',
    portfolio: 'full portfolio',
    photo: 'photo',
    sports_photos: 'sports photos',
  },
  ru: {
    preview_title: 'Andri Jasinski, спортивный фотограф',
    search_title: 'Andri Jasinski, спортивный фотограф в Таллинне, Тарту и Риге',
    search_description:
      'Спортивный фотограф в Таллинне, Тарту, Риге и Хельсинки. Бокс, единоборства, американский футбол и другие виды спорта. Пришли дату и место, я пришлю цену.',
    nav_label: 'Главное меню',
    languages_label: 'Язык',
    lightbox_previous: 'предыдущее фото',
    lightbox_next: 'следующее фото',
    portfolio: 'всё портфолио',
    photo: 'фото',
    sports_photos: 'спортивные фото',
  },
};

const copy = { et: [et, etAlbums], en: [en, enAlbums], ru: [ru, ruAlbums] };

export type Strings = Record<CopyKey, string> & (typeof additions)[Locale];

export function getStrings(locale: Locale): Strings {
  const [page, albums] = copy[locale].map((source) => load(source) as Record<CopyKey, string>);
  return { ...page, ...albums, ...additions[locale] };
}
