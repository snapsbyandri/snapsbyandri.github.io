import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const copies = {
  'handoff/i18n/et.yaml': 'src/i18n/et.yaml',
  'handoff/i18n/en.yaml': 'src/i18n/en.yaml',
  'handoff/i18n/ru.yaml': 'src/i18n/ru.yaml',
  'handoff/data/gallery.yaml': 'src/data/gallery.yaml',
};

for (const [original, copy] of Object.entries(copies)) {
  test(`${copy} is identical to the approved ${original}`, () => {
    expect(readFileSync(copy).equals(readFileSync(original))).toBe(true);
  });
}
