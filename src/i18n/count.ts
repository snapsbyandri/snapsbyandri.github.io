import type { Locale } from './locales';

export function countOf(template: string, n: number, locale: Locale): string {
  const forms = template.split(' | ');
  const form = ['one', 'few', 'many'].indexOf(new Intl.PluralRules(locale).select(n));
  return (forms[form] ?? forms.at(-1)!).replace('{n}', String(n));
}
