import { Link } from 'react-router-dom';
import { communityGuide } from '../data/community';

export function CommunityGuide({ language }: { language: 'en' | 'tr' }) {
  return (
    <section className="space-y-6">
      <h2 className="text-3xl font-bold">
        {language === 'tr' ? 'Gallipoli’de neler bulabilirsiniz?' : 'What you can find at Gallipoli'}
      </h2>
      {communityGuide[language].map(({ title, text, label, path }) => (
        <div key={path}>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="text-white">{text}</p>
          {path.startsWith('/') ? <Link className="underline" to={path}>{label}</Link>
            : <a className="underline" href={path}>{label}</a>}
        </div>
      ))}
    </section>
  );
}
