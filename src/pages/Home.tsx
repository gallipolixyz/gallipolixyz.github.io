import { LatestContent } from '../components/LatestContent';
import { SecurityNews } from '../components/SecurityNews';
import { Hero } from '../components/Hero';
import { PageTransition } from '../components/PageTransition';

export function Home() {
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1} className="pt-16">
        <Hero />
        <LatestContent />
        <SecurityNews />
      </main>
    </PageTransition>
  );
}