import { Link } from 'react-router-dom';
import { CommunityGuide } from '../components/CommunityGuide';
import { communityDescription } from '../data/community';

export function TurkishAbout() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl space-y-8 px-6 pb-20 pt-28">
      <Link to="/about/" hrefLang="en" lang="en" className="underline">English</Link>
      <h1 className="text-4xl font-bold">Gallipoli Siber Güvenlik Topluluğu</h1>
      <p className="text-lg text-white">{communityDescription.tr}</p>
      <CommunityGuide language="tr" />
    </main>
  );
}
