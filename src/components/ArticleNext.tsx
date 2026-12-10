import type { SiteLanguage } from '../data/siteLanguage';
import { blogPaths } from '../data/blogCopy';
import React from 'react';

import { getRelatedArticles, type Blog } from '../data/blogs';
import { articlePath } from '../data/routes';
import { telegramUrl } from '../data/communityChannels';

const socSeries = ['soc-lab-1-pfsense', 'soc-lab-2-windows11', 'soc-lab-3-winserver', 'soc-lab-4-ad', 'soc-lab-5-ubuntu-wazuh', 'soc-lab-6-wazuh'];

export function ArticleNext({ article, language = article.language ?? 'tr' }: { article: Blog; language?: SiteLanguage }): React.ReactElement {
  const related = getRelatedArticles(article);
  const chapter = socSeries.indexOf(article.slug);
  const tr = language === 'tr';
  return (
    <section lang={tr ? 'tr' : 'en'} className="mx-auto mt-8 max-w-4xl rounded-xl border border-line bg-panel p-5 sm:p-8">
      <h2 className="text-xl font-semibold">{tr ? 'Buradan devam edebilirsin' : 'Where to go next'}</h2>
      {chapter >= 0 && <nav aria-label={tr ? "SOC Lab Rehberi" : "SOC Lab guide"} className="mt-4 flex flex-wrap gap-4 border-b border-line pb-4">
        {chapter > 0 && <a className="text-brand underline" href={articlePath(socSeries[chapter - 1])} data-track="content_next" data-placement="article_series">{tr ? "← Önceki bölüm" : "← Previous chapter"}</a>}
        {chapter < socSeries.length - 1 && <a className="text-brand underline" href={articlePath(socSeries[chapter + 1])} data-track="content_next" data-placement="article_series">{tr ? "Sonraki bölüm →" : "Next chapter →"}</a>}
      </nav>}
      {related.length > 0 && <ul className="mt-4 space-y-3">
        {related.map(({ slug, title }) => <li key={slug} lang={article.language ?? "tr"}>
          <a className="text-brand underline" href={articlePath(slug)} data-track="content_next" data-placement="article_related">{title}</a>
        </li>)}
      </ul>}
      {!related.length && <p className="mt-4"><a className="text-brand underline" href={`${blogPaths[tr ? 'tr' : 'en']}?lang=${tr ? 'tr' : 'en'}`} data-track="content_next" data-placement="article_related">{tr ? 'Türkçe makalelere göz at' : 'Browse English articles'}</a></p>}
      <p className="mt-4 text-muted">
        {tr ? 'Bir soru veya yorumun var mı? ' : 'Have a question or takeaway? '}
        <a href={telegramUrl} className="text-brand underline" data-track="join_click" data-placement="article">{tr ? 'Gel, Telegram’da konuşalım' : 'Discuss it on Telegram'}</a>.
      </p>
    </section>
  );
}
