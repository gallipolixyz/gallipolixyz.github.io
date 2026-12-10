import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { blogs } from '../src/data/blogs';
import { articleShareImage, shareImageHeight, shareImageWidth } from '../src/data/shareImages';

export async function writeArticleShareImages(outputDir: string) {
  for (const { slug, image } of blogs) {
    const sharePath = articleShareImage(slug, image);
    if (!sharePath) continue;
    const target = resolve(outputDir, sharePath.slice(1));
    await mkdir(dirname(target), { recursive: true });

    try {
      await sharp(resolve(outputDir, image.slice(1)))
        .autoOrient()
        .flatten({ background: '#1b1e1c' })
        .resize(shareImageWidth, shareImageHeight, { fit: 'contain', background: '#1b1e1c' })
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(target);
    } catch (error) {
      throw new Error(`Could not create the share image for ${slug} from ${image}`, { cause: error });
    }
  }
}
