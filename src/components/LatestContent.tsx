import { rotationDayMs } from '../utils/homeRotation';
import { useHomeRotation } from '../hooks/useHomeRotation';
import { getAllEvents } from '../data/events';
import { getRecording } from '../data/videoMetadata';
import { sitePaths } from '../data/siteLanguage';
import { blogPaths } from '../data/blogCopy';
import { articleThumbnail } from '../data/shareImages';
import React from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { blogs } from '../data/blogs';
import { youtubeUrl } from '../data/communityChannels';
import { articlePath } from '../data/routes';
import youtubeReleases from '../data/youtube-releases.json';

interface Release {
  title: string;
  href: string;
  image: string;
  publishedAt: string;
  author?: string;
  excerpt?: string;
  language?: string;
  thumbnail?: string;
}

const itemCount = 3;
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

type PublishedBlog = (typeof blogs)[number] & { publishedAt: string };
const articles: Release[] = blogs
  .filter((blog): blog is PublishedBlog => Boolean(blog.publishedAt && Number.isFinite(Date.parse(blog.publishedAt))))
  .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
  .map((blog) => ({
    ...blog,
    href: articlePath(blog.slug),
    language: blog.language ?? 'tr',
    thumbnail: articleThumbnail(blog.slug, blog.image, 640),
  }));

const uploads: Release[] = youtubeReleases.map(({ id, title, publishedAt }) => ({
  title,
  publishedAt,
  href: `https://www.youtube.com/watch?v=${id}`,
  image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
}));

const recordings = getAllEvents().flatMap((event) => {
  const recording = getRecording(event);
  return recording ? [{
    title: event.title,
    href: `https://www.youtube.com/watch?v=${recording.id}`,
    publishedAt: recording.uploadDate,
    image: recording.thumbnailUrl,
  }] : [];
});
const videoArchive = [...new Map([...recordings, ...uploads].map((video) => [video.href, video])).values()];

function ReleaseItem({ item, video, lead, language, optimized }: { item: Release; video: boolean; lead: boolean; language: 'en' | 'tr'; optimized: boolean }) {
  const ImageIcon = video ? ArrowUpRight : ArrowRight;

  return (
    <li>
      <a
        href={item.href} data-track="content_next" data-placement="home_latest"
        className={lead
          ? 'group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-control'
          : 'group grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-line bg-panel p-2.5 transition-colors hover:border-control sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:gap-4'}
      >
        <div className={`relative overflow-hidden bg-canvas ${lead ? 'aspect-video' : 'aspect-video rounded-md'}`}>
          <img
            src={optimized ? item.thumbnail ?? item.image : item.image}
            alt=""
            loading="lazy"
            decoding="async"
            width={480}
            height={270}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {video && lead && (
            <span className="absolute bottom-4 left-4 grid h-11 w-11 place-items-center rounded-full bg-canvas/95 text-ink">
              <Play aria-hidden="true" size={18} fill="currentColor" />
            </span>
          )}
        </div>
        <div className={lead ? 'flex min-h-44 flex-1 flex-col p-5 sm:p-6' : 'min-w-0'}>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <time dateTime={item.publishedAt}>{dateFormat.format(new Date(item.publishedAt))}</time>
            {lead && item.author && <React.Fragment><span aria-hidden="true">·</span><span>{item.author}</span></React.Fragment>}
          </p>
          <h4 lang={item.language} className={lead
            ? 'mt-2 text-pretty text-lg font-semibold leading-snug text-ink group-hover:text-brand sm:text-xl'
            : 'mt-1 break-words text-sm font-medium leading-snug text-ink group-hover:text-brand'}>
            {item.title}
          </h4>
          {lead && item.excerpt && <p lang={item.language} className="mt-2 text-sm leading-relaxed text-muted">{item.excerpt}</p>}
          {lead && (
            <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-medium text-brand">
              {video ? (language === 'tr' ? 'YouTube’da izle' : 'Watch on YouTube') : (language === 'tr' ? 'Makaleyi oku' : 'Read article')}
              <ImageIcon aria-hidden="true" size={16} />
            </span>
          )}
        </div>
        {!lead && <ImageIcon aria-hidden="true" size={16} className="text-muted group-hover:text-brand" />}
      </a>
    </li>
  );
}

export function LatestContent({ language = 'en', optimized = false }: { language?: 'en' | 'tr'; optimized?: boolean }) {
  const tr = language === 'tr';
  const articleSelection = useHomeRotation(articles, 'articles', itemCount);
  const videoSelection = useHomeRotation(videoArchive, 'videos', itemCount);
  const groups = [
    { id: 'latest-articles', title: tr ? 'Öne çıkan makaleler' : 'Featured articles', items: articleSelection, href: blogPaths[language], link: tr ? 'Tüm makaleler' : 'All articles', video: false },
    { id: 'latest-videos', title: tr ? 'Öne çıkan videolar' : 'Featured videos', items: videoSelection, href: `${youtubeUrl}/videos`, link: tr ? 'YouTube kanalı' : 'YouTube channel', video: true },
  ];

  return (
    <section id="latest" data-rotation-day={Math.floor(Date.now() / rotationDayMs)} tabIndex={-1} aria-labelledby="latest-title" className="scroll-mt-24 border-t border-line bg-canvas px-4 pb-20 pt-9 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-6xl">
        <h2 id="latest-title" className="mb-7 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{tr ? 'Gelibolu’da son günlerde ne yaptık?' : 'What we’ve been up to at Gallipoli'}</h2>
        <div className="grid gap-10 md:grid-cols-2 md:gap-7">
          {groups.map(({ id, title, items, href, link, video }) => (
            <section key={id} aria-labelledby={id} className="grid min-w-0 content-start gap-3 md:grid-rows-subgrid md:row-span-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 id={id} className="text-lg font-semibold text-ink">{title}</h3>
                <a href={href} className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-brand hover:underline">
                  {link}
                  {video ? <ArrowUpRight aria-hidden="true" size={15} /> : <ArrowRight aria-hidden="true" size={15} />}
                </a>
              </div>
              <ul className="grid gap-2.5 md:row-span-3 md:grid-rows-subgrid">
                {items.map((item, index) => <ReleaseItem key={item.href} item={item} language={language} optimized={optimized} video={video} lead={index === 0} />)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RecentCommunityVideos({ language = 'en' }: { language?: keyof typeof sitePaths.events }): React.ReactElement {
  return (
    <section className="my-7 rounded-xl border border-line bg-panel p-4 sm:p-5">
      <h2 className="text-xl font-semibold">{language === 'tr' ? 'Gelibolu’dan son videolar' : 'Recent Gallipoli videos'}</h2>
      <ul className="mt-3 space-y-3">
        {uploads.slice(0, itemCount).map(({ title, href, publishedAt }) => (
          <li key={href} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <a href={href} className="text-brand underline" data-track="content_next" data-placement="events_channel">{title}</a>
            <time className="shrink-0 text-xs text-muted" dateTime={publishedAt}>{dateFormat.format(new Date(publishedAt))}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}
