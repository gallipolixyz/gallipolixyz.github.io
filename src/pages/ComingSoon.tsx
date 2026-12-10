import { Link } from 'react-router-dom';
import { telegramUrl } from '../data/communityChannels';

export default function ComingSoon() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-2xl space-y-5 px-6 pb-20 pt-32">
      <h1 className="text-4xl font-bold">This page isn’t ready yet</h1>
      <p className="text-muted">In the meantime, you can pick something to read or come see what people are talking about.</p>
      <div className="flex flex-wrap gap-4">
        <Link className="text-brand underline" to="/blog/">Find an article</Link>
        <a className="text-brand underline" href={telegramUrl}>Come talk on Telegram</a>
      </div>
    </main>
  );
}
