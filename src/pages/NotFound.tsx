import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { sitePaths } from '../data/siteLanguage';
import { blogPaths } from '../data/blogCopy';
import { Link } from 'react-router-dom';

export function NotFound() {
  const language = useSiteLanguage();
  const tr = language === "tr";
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-2xl px-6 pb-16 pt-36 text-center">
      <h1 className="mb-4 text-4xl font-bold">{tr ? "Sayfayı bulamadık" : "Page not found"}</h1>
      <p className="mb-8 text-ink">{tr ? "Ana sayfaya dönebilir, bir makale seçebilir ya da etkinliklere göz atabilirsin." : "We couldn’t find that page. You can head home, pick an article or find an event."}</p>
      <nav aria-label={tr ? "Bir sayfa bul" : "Find a page"} className="flex flex-wrap justify-center gap-6">
        <Link className="underline" to={tr ? "/tr/" : "/"}>{tr ? "Ana sayfa" : "Home"}</Link>
        <Link className="underline" to={blogPaths[language]}>{tr ? "Makaleler" : "Blog"}</Link>
        <Link className="underline" to={sitePaths.events[language]}>{tr ? "Etkinlikler" : "Events"}</Link>

      </nav>
    </main>
  );
}
