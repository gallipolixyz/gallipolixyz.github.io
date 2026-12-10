import { turkishGuide } from '../data/turkishGuide';
import * as React from 'react';
import { beginnerGuide, beginnerGuideSections } from '../data/beginnerGuide';
import { capstoneEvents, courseComparisons, studyPlan } from '../data/beginnerGuideStudyPlan';
import { telegramUrl } from '../data/communityChannels';

type GuideLink = React.ComponentType<React.PropsWithChildren<{ href: string; className: string; hrefLang?: string }>> | 'a';
type GuideSources = (typeof beginnerGuideSections)[number]['resources'];

const linkStyle = 'font-medium text-brand underline decoration-brand/60 underline-offset-4 hover:text-ink';

function ResourceList({ title, resources, Link = 'a' }: {
  title: string;
  resources: GuideSources;
  Link?: GuideLink;
}) {
  if (!resources.length) return null;

  return (
    <div className="min-w-0">
      <h3 className="mb-3 text-lg font-semibold text-ink">{title}</h3>
      <ol className="space-y-4">
        {resources.map(({ title, path, note, language }) => (
          <li key={path}>
            {React.createElement(Link, { href: path, hrefLang: language, className: linkStyle }, title)}
            {language && (
              <span className="ml-2 inline-block rounded border border-line px-1.5 text-xs text-muted">
                {language === 'tr' ? 'Turkish' : 'English'}
              </span>
            )}
            <p className="mt-1 text-sm leading-relaxed text-muted">{note}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function BeginnerGuideContent({ Link = 'a' }: { Link?: GuideLink }) {
  return (
    <article className="space-y-12">
      <header className="page-masthead space-y-5 text-left">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">{beginnerGuide.title}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{beginnerGuide.description}</p>
        <p className="max-w-2xl leading-relaxed text-ink">
          Start with a browser and a place to take notes. Follow the first two modules in order, then use the study plan
          to choose a project. Gallipoli resources have language labels, and every module has an English reference.
        </p>
        <a href="#security-basics" className="inline-flex rounded-lg bg-brand px-4 py-2.5 font-semibold text-canvas hover:bg-ink">
          Start with the fundamentals
        </a>
        <a href="#study-plan" className={`ml-4 inline-block py-2 ${linkStyle}`}>See the four-week plan</a>
        <p><a className="text-brand underline" href={telegramUrl} data-track="join_click" data-placement="guide_intro">Ask a study question on Telegram</a></p>
      </header>

      <p><a className={linkStyle} lang="tr" href={turkishGuide.path} data-site-language="tr">{turkishGuide.title}</a></p>
      <nav aria-labelledby="guide-contents" className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
        <h2 id="guide-contents" className="mb-4 text-xl font-semibold text-ink">Learning roadmap</h2>
        <ol className="grid list-decimal gap-x-8 gap-y-3 pl-5 text-muted sm:grid-cols-2">
          {beginnerGuideSections.map(({ id, title }) => (
            <li key={id}><a href={`#${id}`} className={linkStyle}>{title}</a></li>
          ))}
          <li><a href="#capstone" className={linkStyle}>Capstone investigation</a></li>
          <li><a href="#global-courses" className={linkStyle}>Compare global beginner courses</a></li>
        </ol>
      </nav>

      <section id="study-plan" aria-labelledby="study-plan-title" className="scroll-mt-24 space-y-4">
        <h2 id="study-plan-title" className="text-2xl font-semibold text-ink sm:text-3xl">A four-week study plan</h2>
        <p className="max-w-3xl leading-relaxed text-muted">
          Try two or three sessions a week at your own pace. In each session, pick one resource, do the exercise
          and save the result. A browser and notes are enough for the first session and the capstone.
          Linux practice can use a local virtual machine, and the full SOC lab is optional.
          Use fictional data and systems you own or have explicit permission to use.
        </p>
        <ol className="grid gap-3 sm:grid-cols-2">
          {studyPlan.map(({ week, modules, output }) => (
            <li key={week} className="rounded-xl border border-line bg-panel p-4">
              <h3 className="mb-2 font-semibold text-ink">Week {week}</h3>
              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {modules.map(({ id, title }) => (
                  <li key={id}><a href={`#${id}`} className={linkStyle}>{title}</a></li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-muted">{output}</p>
            </li>
          ))}
        </ol>
      </section>

      {beginnerGuideSections.map(({ id, title, outcome, introduction, exercise, completion, question, answer, resources, videos, references }) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-5 border-t border-line pt-8">
          <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h2>
          <p className="max-w-3xl font-medium text-ink">{outcome}</p>
          <p className="max-w-3xl leading-relaxed text-muted">{introduction}</p>
          <div className="rounded-xl border-l-2 border-brand bg-panel p-5">
            <h3 className="mb-2 font-semibold text-ink">Practice</h3>
            <p className="max-w-3xl leading-relaxed text-muted">{exercise}</p>
            <h4 className="mb-1 mt-4 font-semibold text-ink">What to save</h4>
            <p className="max-w-3xl leading-relaxed text-muted">{completion}</p>
          </div>
          <details className="rounded-xl border border-line p-4">
            <summary className="cursor-pointer font-medium text-ink">{question}</summary>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted">{answer}</p>
          </details>
          <details className="rounded-xl border border-line p-4" open={id === 'security-basics'}>
            <summary className="cursor-pointer font-medium text-ink">Read, watch and reference</summary>
            <div className={`mt-4 grid gap-6 ${videos.length ? 'sm:grid-cols-2 lg:grid-cols-3' : resources.length ? 'sm:grid-cols-2' : ''}`}>
              <ResourceList title="Read on Gallipoli" resources={resources} Link={Link} />
              <ResourceList title="Watch on Gallipoli" resources={videos} />
              <ResourceList title="English references" resources={references} />
            </div>
          </details>
        </section>
      ))}

      <section id="capstone" aria-labelledby="capstone-title" className="scroll-mt-24 space-y-5 border-t border-line pt-8">
        <h2 id="capstone-title" className="text-2xl font-semibold text-ink sm:text-3xl">Capstone investigation</h2>
        <p className="max-w-3xl leading-relaxed text-muted">
          You are triaging unusual sign-ins for a fictional organization. All events are from the same day.
          “Unfamiliar device” means the device was missing from the inventory at the time of collection.
          There is no information about MFA, account activity after sign-in or who used either device.
        </p>
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="px-3 py-3 text-left font-semibold text-ink sm:px-4">Fictional identity provider events</caption>
            <thead className="text-ink">
              <tr className="border-t border-line">
                {['Time (UTC)', 'Account', 'Device', 'Result'].map((column) => (
                  <th key={column} scope="col" className="px-3 py-2 sm:px-4">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody className="text-muted">
              {capstoneEvents.map(({ time, account, source, outcome }) => (
                <tr key={time} className="border-t border-line">
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums sm:px-4">{time}</td>
                  <td className="px-3 py-2 sm:px-4">{account}</td>
                  <td className="px-3 py-2 sm:px-4">{source}</td>
                  <td className="px-3 py-2 sm:px-4">{outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details className="rounded-xl border border-line p-4">
          <summary className="cursor-pointer font-medium text-ink">Get the CSV and try a SQL query</summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            Copy these rows into a CSV file. Import the file into a local SQLite table named <code>sign_ins</code>
            {' '}with the first row as the column names. You can also paste the rows into a spreadsheet and filter
            by result.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-panel p-3 text-sm text-ink"><code>{[
            'time_utc,account,device,result',
            ...capstoneEvents.map(({ time, account, source, outcome }) => [time, account, source, outcome].join(',')),
          ].join('\n')}</code></pre>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-panel p-3 text-sm text-ink"><code>{[
            'SELECT account, COUNT(*) AS failed_sign_ins',
            'FROM sign_ins',
            "WHERE result = 'Failed'",
            'GROUP BY account',
            'ORDER BY failed_sign_ins DESC, account;',
          ].join('\n')}</code></pre>
        </details>
        <ol className="max-w-3xl list-decimal space-y-2 pl-5 leading-relaxed text-muted">
          <li>Write a UTC timeline and count failed sign-ins for each account.</li>
          <li>Pick one account to check first. Cite two events and give one plausible benign explanation.</li>
          <li>Name two sources of evidence that would help you decide whether to escalate.</li>
          <li>Write a brief for the next analyst with your priority, reasoning, uncertainty and next action.</li>
        </ol>
        <details className="rounded-xl border border-line p-4">
          <summary className="cursor-pointer font-medium text-ink">Compare your investigation with a worked example</summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            Sam has one failed sign-in and Lee has two. Check Lee first because the failures at 09:12 and 09:13 UTC
            precede a success from an unfamiliar device at 09:14. A new approved device or incomplete inventory could
            explain the label. Check the identity provider’s MFA and session records, then verify the device with the
            account owner or endpoint inventory. Preserve the timeline and escalate through the incident process if
            the sign-in is unrecognized or corroborating evidence points to misuse.
          </p>
        </details>
      </section>

      <section id="global-courses" aria-labelledby="global-courses-title" className="scroll-mt-24 space-y-5 border-t border-line pt-8">
        <h2 id="global-courses-title" className="text-2xl font-semibold text-ink sm:text-3xl">Compare global beginner courses</h2>
        <p className="max-w-3xl leading-relaxed text-muted">
          Choose a starting point by what you want to practice. Check each provider for enrollment and certificate terms.
          To compare professional role profiles, use the{' '}
          <a className={linkStyle} href="https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf">ENISA European Cybersecurity Skills Framework</a>.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {courseComparisons.map(({ title, path, focus, approach }) => (
            <li key={path} className="rounded-xl border border-line bg-panel p-4">
              <h3><a href={path} className={linkStyle} data-track="guide_start" data-placement="resource">{title}</a></h3>
              <p className="mt-2 text-sm font-medium text-ink">{focus}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{approach}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-panel p-5 sm:p-7">
        <h2 className="text-2xl font-semibold text-ink">Keep learning with Gallipoli</h2>
        <p className="max-w-3xl leading-relaxed text-muted">
          Ask about an exercise, find a workshop or browse the full archives for a topic you want to explore further.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          <li><Link href="/blog/" className={linkStyle}>Article archive</Link></li>
          <li><a href="https://www.youtube.com/@gallipolixyz" className={linkStyle}>YouTube channel</a></li>
          <li><Link href="/events/" className={linkStyle}>Events and recordings</Link></li>
          <li><Link href="/programs/" className={linkStyle}>Learning and career programs</Link></li>
          <li><a href={telegramUrl} className={linkStyle} data-track="join_click" data-placement="guide">Telegram community</a></li>
        </ul>
      </section>
    </article>
  );
}
