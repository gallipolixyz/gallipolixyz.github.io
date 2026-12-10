import { useLocation } from 'react-router-dom';
import { applicationEndpoint } from '../data/applicationConfig';
import type { SiteLanguage } from '../data/siteLanguage';
import { Contact as ContactComponent } from '../components/Contact';
import { SocialSection } from '../components/SocialSection';
import { PageTransition } from '../components/PageTransition';

export function Contact({ language = 'en' }: { language?: SiteLanguage }) {
  const { hash } = useLocation();
  const activeTab = hash === '#career' ? 'career' : hash === '#guest' ? 'guest' : 'contact';
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1}>
        <ContactComponent language={language} activeTab={activeTab} endpoint={applicationEndpoint} />
        <SocialSection language={language} />
      </main>
    </PageTransition>
  );
}

export default Contact;
