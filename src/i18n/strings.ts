import { load } from 'js-yaml';
import type { Locale } from './locales';
import en from './en.yaml?raw';
import et from './et.yaml?raw';
import ru from './ru.yaml?raw';

type HandoffKey =
  | 'nav_before'
  | 'nav_now'
  | 'nav_after'
  | 'nav_contact'
  | 'label'
  | 'hero_text'
  | 'intro'
  | 'before_title'
  | 'before_caption'
  | 'now_title'
  | 'now_caption'
  | 'after_title'
  | 'after_caption'
  | 'contact_title_html'
  | 'contact_offer'
  | 'contact_credits'
  | 'lightbox_close'
  | 'lightbox_swipe';

// The YAML files are approved copy, kept identical to handoff/i18n. Strings they lack go here.
const additions = {
  et: {
    page_title: 'Andri Jasinski, spordifotograaf',
    nav_label: 'Peamenüü',
    languages_label: 'Keel',
    lightbox_previous: 'eelmine foto',
    lightbox_next: 'järgmine foto',
    portfolio: 'kogu portfoolio',
  },
  en: {
    page_title: 'Andri Jasinski, sports photographer',
    nav_label: 'Main menu',
    languages_label: 'Language',
    lightbox_previous: 'previous photo',
    lightbox_next: 'next photo',
    portfolio: 'full portfolio',
  },
  ru: {
    page_title: 'Andri Jasinski, спортивный фотограф',
    nav_label: 'Главное меню',
    languages_label: 'Язык',
    lightbox_previous: 'предыдущее фото',
    lightbox_next: 'следующее фото',
    portfolio: 'всё портфолио',
  },
};

const handoff = { et, en, ru };

export type Strings = Record<HandoffKey, string> & (typeof additions)[Locale];

export function getStrings(locale: Locale): Strings {
  return { ...(load(handoff[locale]) as Record<HandoffKey, string>), ...additions[locale] };
}
