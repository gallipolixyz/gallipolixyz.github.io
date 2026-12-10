import type { SiteLanguage } from '../data/siteLanguage';
import { Contact as ContactComponent } from '../components/Contact';
import { SocialSection } from '../components/SocialSection';
import { PageTransition } from '../components/PageTransition';

export function Contact({ language = 'en' }: { language?: SiteLanguage }) {
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1}>
        <ContactComponent language={language} />
        <SocialSection language={language} />
      </main>
    </PageTransition>
  );
}

export default Contact;
