import sharp from 'sharp';
import { hero } from '../data/gallery';

// A centred 1200 × 630 crop cuts the boxer's chin, so the strip is picked by hand.
const FACE_STRIP_TOP = 800;

export async function GET() {
  const { width } = hero.image;
  const image = await sharp(`src/images/${hero.file}`)
    .extract({ left: 0, top: FACE_STRIP_TOP, width, height: Math.round((width * 630) / 1200) })
    .resize(1200, 630)
    .jpeg({ quality: 85 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
}
