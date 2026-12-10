import { About as AboutContent } from '../components/About';

export function About({ language = 'en' }: { language?: 'en' | 'tr' }) {
  return (
    <main id="main-content" tabIndex={-1} className="pt-24 sm:pt-28">
      <AboutContent language={language} />
    </main>
  );
}
