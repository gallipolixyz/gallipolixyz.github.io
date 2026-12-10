import { Link } from 'react-router-dom';
import { communityGuide, getStarterArticles } from '../data/community';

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
      <div>
        <h3 className="text-xl font-semibold">{language === 'tr' ? 'Başlangıç yazıları' : 'Articles to start with'}</h3>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          {getStarterArticles(language).map(({ path, title, language: articleLanguage }) => (
            <li key={path}>
              <Link className="underline" to={path} hrefLang={articleLanguage} lang={articleLanguage}>{title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
