import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMeta } from '../data/pages';

export function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = getPageMeta(pathname);
    document.title = page.title;
    document.documentElement.lang = page.language;

    const tags = {
      'name="description"': page.description,
      'property="og:title"': page.title,
      'property="og:description"': page.description,
      'property="og:image"': page.image,
      'property="og:type"': page.isArticle ? 'article' : 'website',
      'property="og:url"': page.canonical,
      'name="twitter:card"': 'summary_large_image',
      'name="robots"': page.canonical ? undefined : 'noindex',
    };

    for (const [selector, value] of Object.entries(tags)) {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${selector}]`);
      if (!value) {
        tag?.remove();
        continue;
      }
      if (!tag) {
        const [attribute, quotedName] = selector.split('=');
        tag = document.createElement('meta');
        tag.setAttribute(attribute, quotedName.slice(1, -1));
        document.head.append(tag);
      }
      tag.content = value;
    }

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!page.canonical) {
      canonical?.remove();
      return;
    }
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = page.canonical;
  }, [pathname]);

  return null;
}
