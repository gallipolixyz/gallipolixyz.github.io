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
import ComingSoon from './pages/ComingSoon';
import { NotFound } from './pages/NotFound';
import { PageMetadata } from './components/PageMetadata';
import { Contact } from './pages/Contact';
import { beginnerGuide } from './data/beginnerGuide';
import { BeginnerGuideContent } from './pages/BeginnerGuide';
import { TurkishGuideContent } from './pages/TurkishGuide';
import { turkishGuide } from './data/turkishGuide';
import { CommunityContent } from './pages/Community';
import { CommunityFooter } from './components/CommunityPaths';
import { getPageMeta } from './data/pages';
import { routeAliases } from './data/routes';

const BlogDetails = lazy(() => import('./components/BlogDetails'));

function GuideLink({ href, ...props }: React.PropsWithChildren<{ href: string; className: string; hrefLang?: string }>) {
  return <Link to={href} {...props} />;
}

function App({ initialArticle }: { initialArticle?: ComponentType }) {
  const Article = initialArticle ?? BlogDetails;
  useGoogleAnalytics();
  const { pathname } = useLocation();
  const language = getPageMeta(pathname).language;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <nav aria-label={language === "tr" ? "Atlama bağlantıları" : "Skip links"}>
        <a href="#main-content" className="sr-only z-[60] rounded bg-canvas p-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {language === "tr" ? "İçeriğe geç" : "Skip to content"}
        </a>
      </nav>
      <PageMetadata />
      <Navigation />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/tr/blog/" element={<BlogList locale="tr" />} />
        <Route path="/blog/:slug" element={
          <Suspense fallback={<main id="main-content" tabIndex={-1} className="px-6 pt-28"><p role="status">Loading article…</p></main>}>
            <Article />
          </Suspense>
        } />
        <Route path="/programs" element={<Programs />} />
        <Route path={beginnerGuide.path} element={
          <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-5 pb-20 pt-28">
            <BeginnerGuideContent Link={GuideLink} />
          </main>
        } />
        <Route path="/about" element={<About />} />
        <Route path="/tr/" element={<Home language="tr" />} />
        <Route path={turkishGuide.path} element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-20 pt-28"><TurkishGuideContent Link={GuideLink} /></main>} />
        <Route path="/topluluk/" element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-20 pt-28"><CommunityContent language="tr" /></main>} />
        <Route path="/community/" element={<main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-20 pt-28"><CommunityContent /></main>} />
        <Route path="/career" element={<Navigate to={routeAliases['/career']} replace />} />
        <Route path="/timeline" element={<Navigate to={routeAliases['/timeline']} replace />} />
        <Route path="/social" element={<Navigate to={routeAliases['/social']} replace />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<main id="main-content" tabIndex={-1}><EventDetails /></main>} />
        <Route path="/teams" element={<CoreTeam />} />
        <Route path="/coming-soon" element={<ComingSoon />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <CommunityFooter language={language} />
    </div>
  );
}

export default App;