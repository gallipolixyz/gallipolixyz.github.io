import { Link } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { PageTransition } from '../components/PageTransition';

export function Home() {
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1} className="pt-16">
        <Hero />
        <p className="bg-black py-3 text-center text-sm">
          <Link to="/tr/" hrefLang="tr" lang="tr" className="underline">Türkçe</Link>
        </p>
      </main>
    </PageTransition>
  );
}