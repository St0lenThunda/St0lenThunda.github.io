/**
 * Ingestion script: scans the Development folder and writes src/data/generated/projects.json.
 *
 *   npm run ingest                      # scan the parent folder of this repo
 *   PORTFOLIO_SOURCE_DIR=/path npm run ingest
 *
 * It runs automatically before `npm run dev` and `npm run build`. On machines that cannot see
 * the source folder (e.g. GitHub Actions) it keeps the committed snapshot untouched.
 * Only README / STATUS / CHANGELOG / package.json and git metadata are read: never .env files.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildProjects, detectTech, hasProjectSignal } from '../src/engine/ingest.ts';
import type { IngestConfig, PackageInfo, RawProject } from '../src/engine/ingest.ts';
import type { ProjectChild } from '../src/data/projectTypes.ts';

const portfolioDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = resolve(process.env.PORTFOLIO_SOURCE_DIR ?? join(portfolioDir, '..'));
const outFile = join(portfolioDir, 'src/data/generated/projects.json');
const configFile = join(portfolioDir, 'portfolio.config.json');

/** Folders never treated as projects. */
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', 'Vault']);
/** Cap for how many sub-projects of a collection are recorded. */
const MAX_CHILDREN = 80;
/** Pages workflows contain one of these action names. */
const PAGES_MARKERS = /deploy-pages|upload-pages-artifact|gh-pages/;

const readText = (path: string): string | undefined => {
  try { return readFileSync(path, 'utf8'); } catch { return undefined; }
};
const listDir = (dir: string): string[] => {
  try { return readdirSync(dir); } catch { return []; }
};
const isDir = (path: string): boolean => {
  try { return statSync(path).isDirectory(); } catch { return false; }
};
/** Runs git inside `dir`; returns undefined if it is not a repo or git fails. */
const git = (dir: string, ...args: string[]): string | undefined => {
  if (!existsSync(join(dir, '.git'))) return undefined; // avoid accidentally reading a parent repo
  try {
    return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return undefined; }
};
const findFile = (dir: string, entries: string[], names: string[]): string | undefined => {
  const hit = entries.find((e) => names.includes(e.toLowerCase()));
  return hit ? readText(join(dir, hit)) : undefined;
};
const readPackage = (dir: string): PackageInfo | undefined => {
  const text = readText(join(dir, 'package.json'));
  if (!text) return undefined;
  try { return JSON.parse(text) as PackageInfo; } catch { return undefined; }
};

function scanChildren(dir: string): ProjectChild[] {
  const children: ProjectChild[] = [];
  for (const name of listDir(dir).sort()) {
    if (name.startsWith('.') || SKIP_DIRS.has(name) || !isDir(join(dir, name))) continue;
    const childDir = join(dir, name);
    const entries = listDir(childDir).filter((e) => !e.startsWith('.'));
    if (!hasProjectSignal(entries, existsSync(join(childDir, '.git')))) continue;
    const pkg = readPackage(childDir);
    const deps = [...Object.keys(pkg?.dependencies ?? {}), ...Object.keys(pkg?.devDependencies ?? {})];
    const remote = git(childDir, 'remote', 'get-url', 'origin');
    children.push({ name, tech: detectTech(deps, entries), url: remote?.includes('github.com') ? remote : undefined });
    if (children.length >= MAX_CHILDREN) break;
  }
  return children;
}

function scanProject(dirName: string): RawProject | undefined {
  const dir = join(sourceDir, dirName);
  const allEntries = listDir(dir);
  const entries = allEntries.filter((e) => !e.startsWith('.'));
  const hasGit = allEntries.includes('.git');
  const children = scanChildren(dir);
  if (!hasProjectSignal(entries, hasGit) && children.length === 0) return undefined;

  const workflowsDir = join(dir, '.github/workflows');
  const hasPagesWorkflow = listDir(workflowsDir).some((f) => PAGES_MARKERS.test(readText(join(workflowsDir, f)) ?? ''));
  const count = git(dir, 'rev-list', '--count', 'HEAD');

  return {
    dirName,
    readme: findFile(dir, entries, ['readme.md', 'readme']),
    status: findFile(dir, entries, ['status.md']),
    changelog: findFile(dir, entries, ['changelog.md']),
    pkg: readPackage(dir),
    entries,
    remoteUrl: git(dir, 'remote', 'get-url', 'origin'),
    hasPagesWorkflow,
    commitCount: count ? Number(count) : undefined,
    lastCommit: git(dir, 'log', '-1', '--format=%cs'),
    children,
  };
}

function loadConfig(): IngestConfig {
  const text = readText(configFile);
  const fallback: IngestConfig = { exclude: [], overrides: {} };
  if (!text) return fallback;
  try { return { ...fallback, ...(JSON.parse(text) as Partial<IngestConfig>) }; } catch { return fallback; }
}

function main(): void {
  if (process.env.INGEST_SKIP === '1') {
    console.log('[ingest] INGEST_SKIP=1, keeping existing snapshot');
    return;
  }
  const config = loadConfig();
  const selfName = resolve(portfolioDir).split('/').pop();
  const raws: RawProject[] = [];
  for (const name of listDir(sourceDir).sort()) {
    if (name.startsWith('.') || SKIP_DIRS.has(name) || name === selfName || !isDir(join(sourceDir, name))) continue;
    const raw = scanProject(name);
    if (raw) raws.push(raw);
  }

  const projects = buildProjects(raws, config);
  // Safety net: on CI the source folder is empty, so never overwrite a good snapshot with nothing.
  if (projects.length === 0 && existsSync(outFile)) {
    console.log(`[ingest] no projects found in ${sourceDir}; keeping committed snapshot`);
    return;
  }
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify({ generatedAt: new Date().toISOString(), projects }, null, 2)}\n`);
  console.log(`[ingest] ${projects.length} projects → src/data/generated/projects.json`);
  projects.forEach((p) => console.log(`  ${p.featured ? '★' : '·'} ${p.title.padEnd(22)} ${p.category.padEnd(16)} ${p.version.padEnd(12)} ${p.links.live ? 'live' : ''}`));
}

main();

