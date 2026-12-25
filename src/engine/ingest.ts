/**
 * @file ingest.ts
 * @description Pure ingestion engine: turns the *raw facts* about a folder (README text,
 * package.json, git info, file names ...) into a polished `ProjectItem`.
 * It never touches the disk, so every heuristic is unit tested (ingest.test.ts).
 * The disk-reading half lives in `scripts/ingest.ts`.
 */
import type { ProjectChild, ProjectHighlight, ProjectItem, ProjectRelease } from '../data/projectTypes';

// ------------------------------------------------------------------- input types

export interface PackageInfo {
  name?: string;
  version?: string;
  description?: string;
  homepage?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

/** Everything the scanner learned about one top-level folder. */
export interface RawProject {
  dirName: string;
  readme?: string;
  status?: string;
  changelog?: string;
  pkg?: PackageInfo;
  /** Non-hidden file/folder names directly inside the folder. */
  entries: string[];
  remoteUrl?: string;
  hasPagesWorkflow: boolean;
  commitCount?: number;
  /** ISO date (YYYY-MM-DD) of the newest commit. */
  lastCommit?: string;
  children: ProjectChild[];
}

/** Optional per-project tweaks from portfolio.config.json (keyed by folder name). */
export interface ProjectOverride {
  title?: string;
  tagline?: string;
  summary?: string;
  category?: string;
  accentColor?: string;
  featured?: boolean;
  hidden?: boolean;
  highlights?: ProjectHighlight[];
}

export interface IngestConfig {
  exclude: string[];
  overrides: Record<string, ProjectOverride>;
}

// ------------------------------------------------------------------- text helpers

/** Matches emoji so titles and taglines read cleanly. */
const EMOJI = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;
/** Max characters of README kept per project, so the public bundle stays small. */
const MAX_MARKDOWN = 14000;

/** Removes Markdown/emoji decoration, leaving plain readable text. */
export function stripMarkdown(input: string): string {
  return input
    .replace(EMOJI, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*+|`+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** First sentence of a text, shortened to `max` characters on a word boundary. */
export function firstSentence(text: string, max = 140): string {
  const match = /^(.+?[.!?]["')\]]*)(\s|$)/.exec(text);
  const sentence = match ? match[1] : text;
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : cut.length)}…`;
}

export function slugify(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** "rocksmith-forge" → "Rocksmith Forge"; already-cased names such as "FahCues" are kept. */
export function prettifyName(dirName: string): string {
  return dirName
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) => (w === w.toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

/** True for READMEs that are really a pinned status note rather than project docs. */
export function isStatusDoc(readme: string): boolean {
  const heading = /^#\s+(.*)$/m.exec(readme)?.[1] ?? '';
  return /project status|pinned/i.test(stripMarkdown(heading));
}

// ------------------------------------------------------------------- extraction

/** Lines that look like metadata, not a description of the project. */
const JUNK_LINE = /^(\*\*)?\s*(version|build status|status|note|absolute path|last updated|date)\b/i;

/** Finds a one-line description: first useful blockquote, else first prose paragraph. */
export function extractTagline(readme: string): string | undefined {
  const lines = readme.split('\n').map((l) => l.trim());
  const quotes = lines
    .filter((l) => l.startsWith('>'))
    .map((l) => l.replace(/^>\s?/, ''))
    .filter((l) => l && !l.startsWith('[!') && !JUNK_LINE.test(l) && !/project status|pinned/i.test(l));
  const prose = lines.filter((l) => l.length > 25 && !/^[#>\-*|![<`\d]/.test(l) && !JUNK_LINE.test(l) && !/project status|pinned/i.test(l));
  for (const candidate of [...quotes, ...prose]) {
    const text = stripMarkdown(candidate);
    if (text.length >= 12) return firstSentence(text);
  }
  return undefined;
}

/** Section names that carry no project-specific information. */
const GENERIC_HEADING = /^(overview|installation|usage|license|getting started|table of contents|contributing|development|live website|links|tech stack|stack|features|key features|vision|architecture)\b/i;
const JUNK_BOLD_TITLE = /^(version|build status|status|date|overall health|test coverage|current|last)\b/i;

/** Pulls up to `max` "feature" highlights from `- **Label**: description` bullets, then headings. */
export function extractHighlights(markdown: string, max = 6): ProjectHighlight[] {
  const found: ProjectHighlight[] = [];
  const seen = new Set<string>();
  const add = (rawTitle: string, rawDesc: string): void => {
    const title = stripMarkdown(rawTitle).replace(/[:\-–—\s]+$/, '');
    const key = title.toLowerCase();
    if (!title || title.length > 56 || seen.has(key) || JUNK_BOLD_TITLE.test(title) || found.length >= max) return;
    seen.add(key);
    found.push({ title, description: firstSentence(stripMarkdown(rawDesc), 240) });
  };

  const lines = markdown.split('\n');
  for (const line of lines) {
    const m = /^\s*[-*]\s+\*\*([^*]+)\*\*\s*[:\-–—]?\s*(.*)$/.exec(line);
    if (m) add(m[1], m[2]);
  }
  if (found.length < max) {
    for (let i = 0; i < lines.length; i++) {
      const h = /^#{2,3}\s+(.*)$/.exec(lines[i]);
      if (!h) continue;
      const title = stripMarkdown(h[1]);
      if (GENERIC_HEADING.test(title)) continue;
      const body = lines.slice(i + 1).find((l) => l.trim() && !/^[#|`>\-*\d]/.test(l.trim()));
      if (body) add(title, body);
    }
  }
  return found;
}

/** Extracts a multi-sentence architectural summary from README prose. */
export function extractSummary(readme: string | undefined, maxChars = 420): string | undefined {
  if (!readme) return undefined;
  const prose = readme
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 30 && !/^[#>\-*|![<`\d]/.test(l) && !JUNK_LINE.test(l) && !/project status|pinned/i.test(l))
    .map((l) => stripMarkdown(l))
    .filter((l) => l.length >= 20);
  if (!prose.length) return undefined;
  const joined = prose.slice(0, 3).join(' ');
  return joined.length <= maxChars ? joined : `${joined.slice(0, maxChars - 1).trimEnd()}…`;
}

/** Extracts the latest version and up to 5 bullet notes from CHANGELOG.md. */
export function extractLatestRelease(changelog: string | undefined): ProjectRelease | undefined {
  if (!changelog) return undefined;
  const lines = changelog.split('\n');
  const headerIdx = lines.findIndex((l) => /^##\s+\[?v?\d+\.\d+\.\d+/.test(l.trim()));
  if (headerIdx === -1) return undefined;
  const versionMatch = /v?(\d+\.\d+\.\d+[\w.-]*)/.exec(lines[headerIdx]);
  if (!versionMatch) return undefined;
  const notes: string[] = [];
  for (let i = headerIdx + 1; i < lines.length && notes.length < 5; i++) {
    const line = lines[i].trim();
    if (/^##\s+/.test(line)) break;
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    if (bullet) {
      const clean = stripMarkdown(bullet[1]);
      if (clean) notes.push(clean);
    }
  }
  return notes.length ? { version: `v${versionMatch[1]}`, notes } : undefined;
}

export interface StatusInfo {
  phase?: string;
  version?: string;
}

/** Reads `Current Phase` / `Current Version` style lines from a STATUS.md. */
export function parseStatus(status: string | undefined): StatusInfo {
  if (!status) return {};
  const phase = /Current Phase[\s:*]*(.+)$/im.exec(status)?.[1] ?? /Current Status[\s:*]*(.+)$/im.exec(status)?.[1];
  const version = /Current Version[\s:*`]*v?(\d+\.\d+\.\d+[\w.-]*)/i.exec(status)?.[1];
  return { phase: phase ? stripMarkdown(phase).replace(/\s*—\s*[A-Z]+$/, '') : undefined, version };
}

function validVersion(v: string | undefined): string | undefined {
  return v && v !== '0.0.0' ? v : undefined;
}

/** Picks the most trustworthy version: STATUS explicit → package.json → text mentions. */
export function pickVersion(raw: RawProject): string | undefined {
  const fromStatus = parseStatus(raw.status).version;
  const fromText = (text?: string): string | undefined => /\bv?(\d+\.\d+\.\d+)\b/.exec((text ?? '').slice(0, 800))?.[1];
  const fromChangelog = /^##\s*\[?v?(\d+\.\d+\.\d+)/m.exec(raw.changelog ?? '')?.[1];
  return validVersion(fromStatus) ?? validVersion(raw.pkg?.version) ?? fromText(raw.status) ?? fromChangelog ?? fromText(raw.readme);
}

// ------------------------------------------------------------------- tech detection

interface TechRule {
  label: string;
  match: (dep: string) => boolean;
}
/** Ordered by prominence so frameworks come before tooling. */
const TECH_RULES: TechRule[] = [
  { label: 'Vue 3', match: (d) => d === 'vue' },
  { label: 'React', match: (d) => d === 'react' },
  { label: 'Astro', match: (d) => d === 'astro' },
  { label: 'Svelte', match: (d) => d === 'svelte' },
  { label: 'Quasar', match: (d) => d === 'quasar' || d.startsWith('@quasar/') },
  { label: 'Tauri', match: (d) => d.startsWith('@tauri-apps/') },
  { label: 'Electron', match: (d) => d === 'electron' },
  { label: 'Three.js', match: (d) => d === 'three' },
  { label: 'Vite', match: (d) => d === 'vite' },
  { label: 'Tailwind CSS', match: (d) => d === 'tailwindcss' },
  { label: 'Pinia', match: (d) => d === 'pinia' },
  { label: 'Vue Router', match: (d) => d === 'vue-router' },
  { label: 'Dexie.js', match: (d) => d === 'dexie' },
  { label: 'Supabase', match: (d) => d.startsWith('@supabase/') },
  { label: 'chess.js', match: (d) => d === 'chess.js' },
  { label: 'Netlify', match: (d) => d.startsWith('@netlify/') },
  { label: 'PWA', match: (d) => d === 'vite-plugin-pwa' },
  { label: 'Express', match: (d) => d === 'express' },
  { label: 'GSAP', match: (d) => d === 'gsap' },
  { label: 'VitePress', match: (d) => d === 'vitepress' },
  { label: 'TypeScript', match: (d) => d === 'typescript' },
  { label: 'Vitest', match: (d) => d === 'vitest' },
  { label: 'Playwright', match: (d) => d === '@playwright/test' },
];

/** Max technologies shown per project; more than this turns the card into noise. */
const MAX_TECH = 8;

/** Maps dependency names and file names to display labels. */
export function detectTech(deps: string[], entries: string[]): string[] {
  const out: string[] = [];
  for (const rule of TECH_RULES) if (deps.some(rule.match)) out.push(rule.label);
  const has = (re: RegExp): boolean => entries.some((e) => re.test(e));
  if (has(/\.(xcodeproj|xcworkspace|playground|swift)$|^Package\.swift$/)) out.push('Swift');
  if (has(/\.(mlproj|mlmodel)$/)) out.push('CoreML');
  if (has(/^Cargo\.toml$/)) out.push('Rust');
  if (has(/^(requirements\.txt|pyproject\.toml)$/)) out.push('Python');
  if (has(/^netlify\.toml$/) && !out.includes('Netlify')) out.push('Netlify');
  if (has(/^render\.yaml$/)) out.push('Render');
  if (has(/^Dockerfile$/)) out.push('Docker');
  if (!out.includes('TypeScript') && has(/^tsconfig.*\.json$/)) out.push('TypeScript');
  return out.slice(0, MAX_TECH);
}

/** True if a folder looks like a real project (so stray folders are ignored). */
export function hasProjectSignal(entries: string[], hasGit: boolean): boolean {
  return (
    hasGit ||
    entries.some((e) => /^(readme(\.md)?|package\.json|cargo\.toml|package\.swift|pyproject\.toml|requirements\.txt|src)$/i.test(e)) ||
    entries.some((e) => /\.(xcodeproj|xcworkspace|playground)$/.test(e))
  );
}

// ------------------------------------------------------------------- classification

/** Chooses a category from tech + wording. Rules run in order; first match wins. */
export function inferCategory(title: string, tagline: string, readme: string, tech: string[]): string {
  const text = `${title} ${tagline} ${readme.slice(0, 4000)}`.toLowerCase();
  if (tech.includes('Swift')) return 'Mobile & AI';
  if (/\b(billiard|pool table|pool cue|billiard cue|custom cue|diamond system|chess|tournament|bracket)\b/.test(text)) return 'Games & Sports';
  if (/\b(audio|music|chord|guitar|rocksmith|dsp|midi|synth|harmonic|fretboard|worklet)\b/.test(text)) return 'Audio & DSP';
  if (/\b(self-teaching|learning system|cognit|spaced repetition|curriculum|flashcard|education)\b/.test(text)) return 'Learning';
  if (tech.includes('Tauri') || tech.includes('Electron') || /\b(desktop|cdlc|patcher|todo|lister)\b/.test(text)) return 'Desktop & Tools';
  return 'Web Applications';
}

/** Brand-ish palette; a project's colour is a stable hash of its folder name. */
const PALETTE = ['#06b6d4', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#f43f5e', '#14b8a6', '#8b5cf6', '#38bdf8'];

export function pickAccent(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// ------------------------------------------------------------------- links & markdown

/** Normalises git remotes (ssh or https) to `https://github.com/owner/repo`. */
export function normalizeGithub(remote: string | undefined): { url: string; owner: string; repo: string } | undefined {
  const m = /github\.com[:/]+([^/]+)\/([^/\s]+?)(?:\.git)?$/.exec((remote ?? '').trim());
  return m ? { url: `https://github.com/${m[1]}/${m[2]}`, owner: m[1], repo: m[2] } : undefined;
}

/** Best guess at a live URL: package homepage → GitHub Pages workflow → link inside the README. */
export function findLiveUrl(raw: RawProject): string | undefined {
  if (raw.pkg?.homepage && /^https?:\/\//.test(raw.pkg.homepage)) return raw.pkg.homepage;
  const gh = normalizeGithub(raw.remoteUrl);
  if (gh && raw.hasPagesWorkflow) return `https://${gh.owner.toLowerCase()}.github.io/${gh.repo}/`;
  const inText = /https?:\/\/[^\s)\]]+\.(?:github\.io|netlify\.app|vercel\.app|pages\.dev)[^\s)\]]*/.exec(raw.readme ?? '');
  return inText?.[0];
}

/**
 * Makes README text safe and presentable for a public page:
 * drops badge/image lines, converts local/file links to plain text and hides local paths.
 */
export function cleanMarkdown(markdown: string): string {
  const cleaned = markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((line) => !/^\s*(\[?!\[[^\]]*\]\([^)]*\)\]?(\([^)]*\))?\s*)+$/.test(line))
    .filter((line) => !/^\s*Absolute Path:/i.test(line))
    .join('\n')
    .replace(/\[([^\]]+)\]\((?!https?:\/\/)[^)]*\)/g, '$1')
    .replace(/\/Users\/[^\s)`'"]+/g, '…')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return cleaned.length > MAX_MARKDOWN ? `${cleaned.slice(0, MAX_MARKDOWN).trimEnd()}\n\n…(truncated, see the repository for the rest)` : cleaned;
}

// ------------------------------------------------------------------- assembly

/** Number of days after which a repo is considered no longer "active". */
const ACTIVE_DAYS = 90;
const DORMANT_DAYS = 365;

function recencyLabel(lastCommit: string | undefined, nowMs: number): string {
  if (!lastCommit) return 'Scaffold';
  const days = (nowMs - Date.parse(lastCommit)) / 86_400_000;
  return days <= ACTIVE_DAYS ? 'Active' : days <= DORMANT_DAYS ? 'Maintained' : 'Archived';
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

/** Builds the synthetic README used when a folder has none (collections, scaffolds). */
function synthesizeMarkdown(title: string, tagline: string, tech: string[], children: ProjectChild[]): string {
  const parts = [`# ${title}`, tagline];
  if (tech.length) parts.push(`**Stack:** ${tech.join(', ')}`);
  if (children.length) {
    parts.push(`## Contents (${children.length})`);
    parts.push(children.map((c) => `- **${c.name}**${c.tech.length ? ` — ${c.tech.join(' · ')}` : ''}`).join('\n'));
  }
  if (!children.length) parts.push('No README was found for this project yet. Add a `README.md` and it will be ingested automatically.');
  return parts.join('\n\n');
}

/** Converts raw folder facts into a `ProjectItem`. */
export function buildProject(raw: RawProject, override: ProjectOverride = {}, nowMs: number = Date.now()): ProjectItem {
  const title = override.title ?? prettifyName(raw.dirName);
  const deps = [...Object.keys(raw.pkg?.dependencies ?? {}), ...Object.keys(raw.pkg?.devDependencies ?? {})];
  const tech = detectTech(deps, raw.entries);
  const readme = raw.readme;
  const isCollection = raw.children.length > 0 && !raw.readme && !raw.pkg;

  const tagline =
    override.tagline ??
    (isCollection ? `A collection of ${raw.children.length} projects` : undefined) ??
    (raw.pkg?.description ? firstSentence(stripMarkdown(raw.pkg.description)) : undefined) ??
    (readme ? extractTagline(readme) : undefined) ??
    `${title}${tech.length ? ` — ${tech.slice(0, 3).join(' · ')}` : ' — early-stage project'}`;

  const status = parseStatus(raw.status);
  const version = isCollection ? `${raw.children.length} projects` : pickVersion(raw) ? `v${pickVersion(raw)}` : '—';
  const statusText = isCollection
    ? recencyLabel(raw.lastCommit, nowMs) === 'Scaffold' ? 'Collection' : recencyLabel(raw.lastCommit, nowMs)
    : status.phase ? truncate(status.phase, 80) : recencyLabel(raw.lastCommit, nowMs);

  let highlights = override.highlights ?? extractHighlights(readme ?? '', 6);
  if (!override.highlights && highlights.length < 6) {
    highlights = [...highlights, ...extractHighlights(raw.status ?? '', 6 - highlights.length)];
  }
  if (!highlights.length) {
    highlights = isCollection
      ? raw.children.slice(0, 6).map((c) => ({ title: c.name, description: c.tech.join(' · ') || 'Sub-project' }))
      : [{ title: tech.length ? 'Tech stack' : 'Early-stage project', description: tech.length ? tech.join(', ') : 'No documentation found yet.' }];
  }

  const summary = override.summary ?? extractSummary(readme);
  const scripts = raw.pkg?.scripts ? Object.keys(raw.pkg.scripts).slice(0, 10) : undefined;
  const latestRelease = extractLatestRelease(raw.changelog);

  const github = normalizeGithub(raw.remoteUrl);
  const accent = override.accentColor ?? pickAccent(raw.dirName);
  const tags = [...tech.map(slugify), ...(/\bASTP\b/.test(`${raw.readme ?? ''}${raw.status ?? ''}`) ? ['astp-provenance'] : [])];

  const metrics = [
    isCollection ? { label: 'Sub-projects', value: String(raw.children.length) } : { label: 'Version', value: version },
    { label: 'Last commit', value: raw.lastCommit ?? 'No git history' },
    raw.commitCount !== undefined ? { label: 'Commits', value: String(raw.commitCount) } : { label: 'Stack', value: `${tech.length} technologies` },
  ];

  const markdownSource = raw.readme ?? raw.status ?? synthesizeMarkdown(title, tagline, tech, raw.children);
  const contents = raw.readme && raw.children.length ? `\n\n## Contents (${raw.children.length})\n\n${raw.children.map((c) => `- **${c.name}**`).join('\n')}` : '';

  return {
    id: slugify(raw.dirName),
    title,
    tagline,
    summary,
    category: override.category ?? inferCategory(title, tagline, readme ?? '', tech),
    badge: isCollection ? `${raw.children.length} sub-projects` : tech.slice(0, 3).join(' · ') || 'Project',
    featured: override.featured ?? false,
    status: statusText,
    version,
    accentColor: accent,
    glowColor: hexToRgba(accent, 0.35),
    techStack: tech,
    tags,
    metrics,
    highlights,
    scripts: scripts?.length ? scripts : undefined,
    latestRelease,
    links: { github: github?.url, live: findLiveUrl(raw) },
    children: raw.children.length ? raw.children : undefined,
    readmeMarkdown: cleanMarkdown(markdownSource + contents),
  };
}

/** How many projects get the wide "featured" treatment automatically. */
const MAX_AUTO_FEATURED = 4;
/** Projects below this activity score are never auto-featured. */
const MIN_FEATURE_SCORE = 10;

/** Builds every project, applies overrides/exclusions, ranks "featured" and sorts. */
export function buildProjects(raws: RawProject[], config: IngestConfig, nowMs: number = Date.now()): ProjectItem[] {
  const entries = raws
    .filter((r) => !config.exclude.includes(r.dirName) && !config.overrides[r.dirName]?.hidden)
    .map((raw) => ({ raw, project: buildProject(raw, config.overrides[raw.dirName], nowMs) }));

  // Auto-feature the most active projects unless the config says otherwise.
  const score = (e: (typeof entries)[number]): number => (e.raw.commitCount ?? 0) + (e.project.links.live ? 30 : 0);
  entries
    .filter((e) => config.overrides[e.raw.dirName]?.featured === undefined && score(e) >= MIN_FEATURE_SCORE)
    .sort((a, b) => score(b) - score(a))
    .slice(0, MAX_AUTO_FEATURED)
    .forEach((e) => { e.project.featured = true; });

  return entries
    .map((e) => e.project)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.metrics[1].value > a.metrics[1].value ? 1 : -1) || a.title.localeCompare(b.title));
}
