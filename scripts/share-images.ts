import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { blogs } from '../src/data/blogs';
import { articleShareImage, articleThumbnail, shareImageHeight, shareImageWidth } from '../src/data/shareImages';

export async function writeArticleShareImages(outputDir: string) {
  await mkdir(resolve(outputDir, 'assets/thumbnails'), { recursive: true });
  for (const { slug, image } of blogs) {
    const sharePath = articleShareImage(slug, image);
    if (!sharePath) continue;
    const target = resolve(outputDir, sharePath.slice(1));
    await mkdir(dirname(target), { recursive: true });

    try {
      const source = sharp(resolve(outputDir, image.slice(1)));
      await source.clone()
        .autoOrient()
        .flatten({ background: '#1b1e1c' })
        .resize(shareImageWidth, shareImageHeight, { fit: 'contain', background: '#1b1e1c' })
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(target);
      for (const width of [320, 640] as const) {
        const thumbnail = articleThumbnail(slug, image, width);
        if (!thumbnail) continue;
        await source.clone().autoOrient()
          .resize(width, Math.round(width * 9 / 16), { fit: 'cover' })
          .webp({ quality: 76 }).toFile(resolve(outputDir, thumbnail.slice(1)));
      }
    } catch (error) {
      throw new Error(`Could not create the share image for ${slug} from ${image}`, { cause: error });
    }
  }
}
