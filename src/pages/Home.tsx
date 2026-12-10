import { SecurityNews } from '../components/SecurityNews';
import { CommunityImpact, CommunityPaths } from '../components/CommunityPaths';
import { LatestContent } from '../components/LatestContent';
import { Hero } from '../components/Hero';

export function Home({ language = 'en' }: { language?: 'tr' | 'en' }) {
  return (
      <main id="main-content" tabIndex={-1} className="pt-16">
        <Hero language={language} />
        <CommunityPaths language={language} />
        <LatestContent language={language} optimized={!import.meta.env.DEV} />
        <SecurityNews language={language} />
        <CommunityImpact language={language} />
      </main>
  );
}