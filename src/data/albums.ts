import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import type { Locale } from '../i18n/locales';
import { getStrings } from '../i18n/strings';
import type { Photo } from './gallery';
import { placeOf } from './place';

const images = import.meta.glob<ImageMetadata>('../content/albums/*/*.{jpg,jpeg,JPG,JPEG}', {
  eager: true,
  import: 'default',
});

const folderOf = (path: string) => path.split('/').at(-2)!;

function filesIn(folder: string) {
  return Object.entries(images)
    .filter(([path]) => folderOf(path) === folder)
    .map(([path, image]) => ({ file: path.split('/').at(-1)!, image }))
    .sort((a, b) => a.file.localeCompare(b.file, 'en', { numeric: true }));
}

export async function getAlbums() {
  const entries = await getCollection('albums');
  const captionFiles = await getCollection('captions');

  const undescribed = Object.keys(images).find(
    (path) => !entries.some(({ filePath }) => folderOf(filePath!) === folderOf(path)),
  );
  if (undescribed) throw new Error(`Album ${folderOf(undescribed)} has photos but no index.yaml`);

  return entries
    .toSorted((a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id))
    .map(({ id, data, filePath }) => {
      const folder = folderOf(filePath!);
      if (!/^[a-z0-9-]+$/.test(folder)) {
        throw new Error(`Rename the album folder "${folder}": use only a-z, 0-9 and hyphens`);
      }

      const captions = captionFiles.find((entry) => entry.id === id)?.data ?? {};
      const photos = filesIn(folder).map(({ file, image }, index): Photo => {
        const altIn = (locale: Locale) =>
          captions[file]?.[locale] || `${data.title}, ${getStrings(locale).photo} ${index + 1}`;
        return {
          file,
          image,
          index,
          aspect: image.width / image.height,
          alt: { et: altIn('et'), en: altIn('en'), ru: altIn('ru') },
        };
      });

      const missing = [data.cover, ...Object.keys(captions)].find(
        (file) => file && !photos.some((photo) => photo.file === file),
      );
      if (missing && photos.length > 0) {
        throw new Error(`Album ${folder} mentions ${missing}, but there is no such photo in its folder`);
      }

      return {
        slug: id,
        title: data.title,
        date: data.date.split('-').reverse().join('.'),
        place: placeOf(data.venue, data.city),
        media: data.media,
        photos,
        cover: photos.find(({ file }) => file === data.cover) ?? photos[0],
      };
    })
    .filter(({ photos }) => photos.length > 0)
    .map((album, index) => ({ ...album, number: String(index + 1).padStart(2, '0') }));
}

export type Album = Awaited<ReturnType<typeof getAlbums>>[number];
