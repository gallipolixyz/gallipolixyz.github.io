// Refresh the GitHub contributor snapshot behind the Hall of Fame.
// Usage: node scripts/update-contributors.mjs [previous-snapshot.json]
import { readFile, writeFile } from 'node:fs/promises';

const account = 'gallipolixyz';
// Accounts whose commits are not a person's: the community account and Claude, which co-writes changes.
const notPeople = new Set([account, 'claude']);
const snapshotPath = new URL('../src/data/github-contributors.json', import.meta.url);
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'gallipoli-site',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(20000) });
  if (response.status !== 202 && !response.ok) throw new Error(`GitHub returned HTTP ${response.status} for ${path}`);
  return response;
}

function validSnapshot(snapshot) {
  return Array.isArray(snapshot?.contributors) && snapshot.contributors.every((person) =>
    /^[a-z\d-]+$/i.test(person?.login ?? '') && Number.isInteger(person.commits) && person.commits > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(person.firstContribution ?? ''));
}

async function readSnapshot(path) {
  try {
    const snapshot = JSON.parse(await readFile(path, 'utf8'));
    return validSnapshot(snapshot) ? snapshot : undefined;
  } catch {
    return undefined;
  }
}

/** GitHub computes these statistics lazily and answers 202 until they are ready. */
async function contributorStats(repo) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const response = await github(`/repos/${account}/${repo}/stats/contributors`);
    if (response.status === 202) {
      await wait(3000);
      continue;
    }
    return response.json();
  }
  throw new Error(`GitHub is still computing contributor statistics for ${repo}`);
}

async function refresh(previous) {
  const knownNames = new Map(previous?.contributors.map(({ login, name }) => [login, name]) ?? []);
  const repos = (await (await github(`/users/${account}/repos?type=owner&per_page=100`)).json())
    .filter((repo) => !repo.fork && !repo.archived)
    .map((repo) => repo.name);

  const people = new Map();
  for (const repo of repos) {
    for (const { author, total, weeks } of await contributorStats(repo)) {
      if (!author || author.type === 'Bot' || author.login.endsWith('[bot]') || notPeople.has(author.login) || !total) continue;
      const firstWeek = weeks.find((week) => week.c > 0)?.w;
      if (!firstWeek) continue;
      const first = new Date(firstWeek * 1000).toISOString().slice(0, 10);
      const person = people.get(author.login) ?? { login: author.login, commits: 0, firstContribution: first, repos: [] };
      person.commits += total;
      if (first < person.firstContribution) person.firstContribution = first;
      person.repos.push(repo);
      people.set(author.login, person);
    }
  }

  for (const person of people.values()) {
    if (!knownNames.has(person.login)) {
      const profile = await (await github(`/users/${person.login}`)).json();
      knownNames.set(person.login, profile.name?.trim() || null);
    }
    person.name = knownNames.get(person.login) ?? null;
  }

  const contributors = [...people.values()]
    .map(({ login, name, commits, firstContribution, repos: personRepos }) => ({ login, name, commits, firstContribution, repos: personRepos.sort() }))
    .sort((a, b) => a.firstContribution.localeCompare(b.firstContribution) || a.login.localeCompare(b.login));
  return { updatedAt: new Date().toISOString(), contributors };
}

const previous = (process.argv[2] && await readSnapshot(process.argv[2])) ?? await readSnapshot(snapshotPath);
let snapshot;
try {
  snapshot = await refresh(previous);
  if (!validSnapshot(snapshot) || !snapshot.contributors.length) throw new Error('GitHub returned no usable contributors');
  console.log(`Read ${snapshot.contributors.length} GitHub contributors.`);
} catch (error) {
  console.warn(`${error.message}; retaining the last available contributor list.`);
  snapshot = previous;
}

if (!snapshot) throw new Error('No valid GitHub contributor list is available');
await writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);
