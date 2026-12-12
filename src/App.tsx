import { cyberWatchPaths } from './data/cyberWatch';
import { pairedPage, sitePaths } from './data/siteLanguage';
import { lazy, Suspense, type ComponentType } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Programs } from './pages/Programs';
import { About } from './pages/About';
import { Events } from './pages/Events';
import BlogList from './components/Blogs';
import { EventDetails } from './components/EventDetails';
import { useGoogleAnalytics } from './hooks/useGoogleAnalytics';
import CoreTeam from './components/CoreTeam';
import { GallipoliIdPage } from './pages/GallipoliId';
import ComingSoon from './pages/ComingSoon';
import { NotFound } from './pages/NotFound';
import { PageMetadata } from './components/PageMetadata';
import { Contact } from './pages/Contact';
import { beginnerGuide } from './data/beginnerGuide';
import { BeginnerGuideContent } from './pages/BeginnerGuide';
import { TurkishGuideContent } from './pages/TurkishGuide';
import { turkishGuide } from './data/turkishGuide';
import { CommunityContent } from './pages/Community';
import { HallOfFameContent } from './pages/HallOfFame';
import { CommunityFooter } from './components/CommunityFooter';
import { hallOfFamePaths, pageKey } from './data/routes';
import { SiteLanguageContext, useLanguagePreference } from './hooks/useSiteLanguage';
import { routeAliases } from './data/routes';

const CyberWatch = lazy(() => import('./pages/CyberWatch'));
const BlogDetails = lazy(() => import('./components/BlogDetails'));

function GuideLink({ href, ...props }: React.PropsWithChildren<{ href: string; className: string; hrefLang?: string }>) {
  return <Link to={href} {...props} />;
}

function App({ initialArticle }: { initialArticle?: ComponentType }) {
  const Article = initialArticle ?? BlogDetails;
  useGoogleAnalytics();
  const { pathname, search, hash, state } = useLocation();
  const { language, selectLanguage } = useLanguagePreference();
  const key = pageKey(pathname);
  const guidePair = key === pageKey(beginnerGuide.path) || key === pageKey(turkishGuide.path)
    ? { en: beginnerGuide.path, tr: turkishGuide.path }
    : undefined;
  const pair = pairedPage(pathname) ?? guidePair;
  const expectedPath = pair?.[language];

  if (expectedPath && pageKey(expectedPath) !== key) {
    return <Navigate to={{ pathname: expectedPath, search, hash }} state={state} replace />;
  }

  return (
    <SiteLanguageContext.Provider value={language}>
    <div id="top" className="min-h-screen bg-canvas text-ink" onClickCapture={(event) => {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLElement>('a[data-site-language]') : null;
      const next = anchor?.dataset.siteLanguage;
      if (next === 'en' || next === 'tr') selectLanguage(next);
    }}>
      <nav aria-label={language === "tr" ? "Atlama bağlantıları" : "Skip links"}>
        <a href="#main-content" className="sr-only z-[60] rounded bg-canvas p-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {language === "tr" ? "İçeriğe geç" : "Skip to content"}
        </a>
      </nav>
      <PageMetadata />
      <Navigation language={language} onLanguageChange={selectLanguage} />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path={cyberWatchPaths[language]} element={
          <Suspense fallback={<main id="main-content" lang={language} className="mx-auto max-w-6xl px-4 pt-28"><h1 className="text-4xl font-bold">{language === "tr" ? "Siber Olaylar" : "Cyber Watch"}</h1><p role="status">{language === "tr" ? "Güncellemeler yükleniyor…" : "Loading updates…"}</p></main>}>
            <CyberWatch language={language} />
          </Suspense>
        } />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/tr/blog/" element={<BlogList locale="tr" />} />
        <Route path="/blog/:slug" element={
          <Suspense fallback={<main id="main-content" tabIndex={-1} className="px-6 pt-28"><p role="status">{language === "tr" ? "Makale yükleniyor…" : "Loading article…"}</p></main>}>
            <Article />
          </Suspense>
        } />
        <Route path={sitePaths.programs.en} element={<Programs />} />
        <Route path={sitePaths.programs.tr} element={<Programs language="tr" />} />
        <Route path={beginnerGuide.path} element={
          <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-5 pb-20 pt-28">
            <BeginnerGuideContent Link={GuideLink} />
          </main>
        } />
        <Route path="/about" element={<About />} />
        <Route path="/tr/about/" element={<About language="tr" />} />
        <Route path="/tr/" element={<Home language="tr" />} />
        <Route path={turkishGuide.path} element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-20 pt-28"><TurkishGuideContent Link={GuideLink} /></main>} />
        <Route path="/topluluk/" element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-20 pt-28"><CommunityContent language="tr" /></main>} />
        <Route path="/community/" element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-20 pt-28"><CommunityContent /></main>} />
        <Route path="/career" element={<Navigate to={routeAliases['/career']} replace />} />
        <Route path="/timeline" element={<Navigate to={routeAliases['/timeline']} replace />} />
        <Route path="/social" element={<Navigate to={routeAliases['/social']} replace />} />
        <Route path={sitePaths.events.en} element={<Events />} />
        <Route path={sitePaths.events.tr} element={<Events language="tr" />} />
        <Route path="/events/:id" element={<main id="main-content" tabIndex={-1}><EventDetails /></main>} />
        <Route path={sitePaths.team.en} element={<CoreTeam />} />
        <Route path={sitePaths.team.tr} element={<CoreTeam language="tr" />} />
        <Route path="/id/:username" element={<GallipoliIdPage />} />
        <Route path={hallOfFamePaths.en} element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-20 pt-28"><HallOfFameContent /></main>} />
        <Route path={hallOfFamePaths.tr} element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-20 pt-28"><HallOfFameContent language="tr" /></main>} />
        <Route path="/coming-soon" element={<ComingSoon />} />
        <Route path={sitePaths.contact.en} element={<Contact />} />
        <Route path={sitePaths.contact.tr} element={<Contact language="tr" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <CommunityFooter language={language} />
    </div>
    </SiteLanguageContext.Provider>
  );
}

export default App;