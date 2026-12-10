import { blogs } from './blogs';
import { getAllEvents } from './events';

export const siteOrigin = 'https://gallipoli.xyz';
const defaultImage = '/assets/GallipoliLogo.png';

interface PageMeta {
  title: string;
  description: string;
  image?: string;
  language?: 'en' | 'tr';
  canonicalPath?: string;
}

export const pages: Record<string, PageMeta> = {
  '/': { title: 'Gallipoli | A hacker saved my life', description: 'A volunteer cybersecurity community with articles, live events, learning programs and career support.' },
  '/about': { title: 'About Gallipoli', description: 'Meet our volunteer cybersecurity community and discover its mission and history.' },
  '/programs': { title: 'Learning and Career Programs', description: 'Explore Gallipoli learning tracks and the Career Matching Program.' },
  '/events': { title: 'Cybersecurity Events', description: 'Find upcoming Gallipoli webinars and recordings of past events.' },
  '/blog': { title: 'Cybersecurity Blog', description: 'Explore cybersecurity articles, learning guides and community stories from Gallipoli.' },
  '/teams': { title: 'Team and Mentors', description: 'Meet the volunteers and mentors behind Gallipoli.' },
  '/contact': { title: 'Contact Gallipoli', description: 'Reach the Gallipoli team, apply to the career program or propose a guest session.' },
  '/coming-soon': { title: 'Coming Soon', description: 'Find out what Gallipoli is working on.' },
  '/career': { title: 'Career Matching Program', description: 'Find out how to apply to the Gallipoli Career Matching Program.', canonicalPath: '/programs' },
  '/timeline': { title: 'Gallipoli Timeline', description: 'Discover the history of the Gallipoli community.', canonicalPath: '/about' },
  '/social': { title: 'Gallipoli on Social Media', description: 'Follow Gallipoli across social platforms.', canonicalPath: '/contact' },
};

for (const blog of blogs) {
  pages[`/blog/${blog.slug}`] = {
    title: blog.title,
    description: blog.excerpt,
    image: blog.image,
    language: blog.language ?? 'tr',
  };
}

for (const event of getAllEvents()) {
  pages[`/events/${event.id}`] = {
    title: event.title,
    description: event.description.split('\n')[0],
    image: event.image ?? event.speaker?.image,
    language: event.language,
  };
}

export function getPageMeta(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = Object.prototype.hasOwnProperty.call(pages, path) ? pages[path] : undefined;
  return {
    title: page ? (path === '/' ? page.title : `${page.title} | Gallipoli`) : 'Page Not Found | Gallipoli',
    description: page?.description ?? 'This page could not be found. Explore the Gallipoli blog and events.',
    language: page?.language ?? 'en',
    image: new URL(page?.image || defaultImage, siteOrigin).href,
    canonical: page ? new URL(page.canonicalPath || path, siteOrigin).href : undefined,
    isArticle: path.startsWith('/blog/') && !!page,
  };
}
