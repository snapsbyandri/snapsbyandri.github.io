import type { ImageMetadata } from 'astro';
import { load } from 'js-yaml';
import type { Locale } from '../i18n/locales';
import source from './gallery.yaml?raw';

interface PhotoEntry {
  file: string;
  aspect: number;
  alt: Record<Locale, string>;
}

interface GalleryFile {
  hero: Omit<PhotoEntry, 'aspect'>;
  sections: {
    id: 'before' | 'now' | 'after';
    html_id: string;
    desktop_rows: PhotoEntry[][];
    mobile_rows: string[][];
  }[];
}

export interface Photo extends PhotoEntry {
  image: ImageMetadata;
  index: number;
}

const images = import.meta.glob<ImageMetadata>('../images/*.jpg', {
  eager: true,
  import: 'default',
});

function imageFor(file: string): ImageMetadata {
  const image = images[`../images/${file}`];
  if (!image) throw new Error(`Photo ${file} is listed in gallery.yaml but missing in src/images`);
  return image;
}

const gallery = load(source) as GalleryFile;

export const hero = { ...gallery.hero, image: imageFor(gallery.hero.file) };

export const acts = gallery.sections.map((section) => {
  const photos = new Map<string, Photo>(
    section.desktop_rows
      .flat()
      .map((entry, index) => [entry.file, { ...entry, index, image: imageFor(entry.file) }]),
  );

  function photo(file: string): Photo {
    const found = photos.get(file);
    if (!found) throw new Error(`${file} is in mobile_rows of "${section.id}" but not in desktop_rows`);
    return found;
  }

  return {
    id: section.id,
    htmlId: section.html_id,
    desktopRows: section.desktop_rows.map((row) => row.map(({ file }) => photo(file))),
    mobileRows: section.mobile_rows.map((row) => row.map(photo)),
  };
});

export type Act = (typeof acts)[number];
