import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getLanguageAlternates, getMetadataTags, getPageMeta } from '../data/pages';
import { getStructuredData, serializeStructuredData } from '../data/structuredData';

export function PageMetadata() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const page = getPageMeta(pathname);
    document.title = page.title;
    document.documentElement.lang = page.language;

    for (const { attribute, key, value } of getMetadataTags(page)) {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!value) {
        tag?.remove();
        continue;
      }
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, key);
        document.head.append(tag);
      }
      tag.content = value;
    }

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!page.canonical) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.append(canonical);
      }
      canonical.href = page.canonical;
    }

    const alternates = getLanguageAlternates(pathname);
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((tag) => tag.remove());
    for (const { language, url } of alternates) {
      const tag = document.createElement('link');
      tag.rel = 'alternate';
      tag.hreflang = language;
      tag.href = url;
      document.head.append(tag);
    }

    const structuredData = getStructuredData(pathname);
    let schema = document.head.querySelector<HTMLScriptElement>('#page-structured-data');
    if (!structuredData) {
      schema?.remove();
    } else {
      if (!schema) {
        schema = document.createElement('script');
        schema.id = 'page-structured-data';
        schema.type = 'application/ld+json';
        document.head.append(schema);
      }
      schema.textContent = serializeStructuredData(structuredData);
    }
  }, [pathname]);

  return null;
}
