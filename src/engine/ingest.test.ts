/**
 * @file ingest.test.ts
 * @description Unit tests for the auto-ingestion engine and dynamic graph builder.
 */
import { describe, expect, it } from 'vitest';
import {
  buildProject,
  buildProjects,
  cleanMarkdown,
  detectTech,
  extractHighlights,
  extractLatestRelease,
  extractSummary,
  extractTagline,
  firstSentence,
  inferCategory,
  pickVersion,
  prettifyName,
  stripMarkdown,
  type RawProject,
} from './ingest';
import { buildGraph } from './graphBuilder';

describe('Text processing & stripping', () => {
  it('stripMarkdown removes markdown syntax and emoji', () => {
    const raw = '# FahCues 🎱⚡ — **Custom** `Billiard` Cues [![badge](https://img.shields.io)](https://link)';
    const stripped = stripMarkdown(raw);
    expect(stripped).not.toContain('🎱');
    expect(stripped).not.toContain('⚡');
    expect(stripped).not.toContain('**');
    expect(stripped).not.toContain('`');
    expect(stripped).toContain('FahCues');
    expect(stripped).toContain('Custom Billiard Cues');
  });

  it('firstSentence truncates on sentence end or max limit', () => {
    const text = 'First sentence here! Second sentence follows. Third sentence.';
    expect(firstSentence(text)).toBe('First sentence here!');
    const long = 'This is a very long description that goes on and on and contains lots of text that needs truncation at a safe word boundary.';
    const truncated = firstSentence(long, 50);
    expect(truncated.endsWith('…')).toBe(true);
    expect(truncated.length).toBeLessThanOrEqual(50);
  });

  it('prettifyName formats kebab-case into Title Case', () => {
    expect(prettifyName('rocksmith-forge')).toBe('Rocksmith Forge');
    expect(prettifyName('spectral-suite')).toBe('Spectral Suite');
    expect(prettifyName('FahCues')).toBe('FahCues'); // preserves PascalCase
  });
});

describe('Documentation extraction', () => {
  it('extractTagline extracts blockquotes, skipping status headers', () => {
    const readme = `
# Project Status: Pinned (Jan 2026)

> Handcrafted weapons of precision with comic book attitude.

## Overview
Some details.
    `;
    expect(extractTagline(readme)).toBe('Handcrafted weapons of precision with comic book attitude.');
  });

  it('extractTagline falls back to first descriptive paragraph', () => {
    const readme = `
# My Project

A subject-agnostic learning system designed for self-teaching complex subjects through modular visualization.
    `;
    expect(extractTagline(readme)).toContain('subject-agnostic learning system');
  });

  it('extractHighlights pulls bullet points with bold titles', () => {
    const doc = `
- **3-Tier Operating Engine**: Decoupled presentation and cue physics rules.
- **Comic-Book Visuals**: High contrast pop-art neon aesthetics.
- **Automated CI/CD Pipeline**: GitHub Actions publishing to GitHub Pages.
- **Version**: 1.0.0 (ignored junk)
    `;
    const highlights = extractHighlights(doc, 3);
    expect(highlights.length).toBe(3);
    expect(highlights[0].title).toBe('3-Tier Operating Engine');
    expect(highlights[1].title).toBe('Comic-Book Visuals');
    expect(highlights[2].title).toBe('Automated CI/CD Pipeline');
  });

  it('cleanMarkdown cleans local file links and system paths', () => {
    const md = `
# Readme
Absolute Path: [file.md](file:///Users/thunda/Desktop/Development/proj/README.md)
Check out /Users/thunda/Desktop/Development/something
[Real Web Link](https://st0lenthunda.github.io)
    `;
    const cleaned = cleanMarkdown(md);
    expect(cleaned).not.toContain('file:///Users/');
    expect(cleaned).not.toContain('Absolute Path:');
    expect(cleaned).toContain('https://st0lenthunda.github.io');
  });
});

describe('Tech stack and category detection', () => {
  it('detectTech detects web frameworks and native Apple platforms', () => {
    const deps = ['vue', 'pinia', 'vite', 'tailwindcss', 'dexie'];
    const entries = ['package.json', 'src', 'tsconfig.json'];
    const tech = detectTech(deps, entries);
    expect(tech).toContain('Vue 3');
    expect(tech).toContain('Pinia');
    expect(tech).toContain('Vite');
    expect(tech).toContain('Tailwind CSS');
    expect(tech).toContain('Dexie.js');
    expect(tech).toContain('TypeScript');
  });

  it('detectTech detects Swift and CoreML from Xcode files', () => {
    const entries = ['ARDicee.xcodeproj', 'PetClassifier.mlmodel', 'main.swift'];
    const tech = detectTech([], entries);
    expect(tech).toContain('Swift');
    expect(tech).toContain('CoreML');
  });

  it('inferCategory classifies by domain keywords and tech', () => {
    expect(inferCategory('Lattice', 'Pool training', 'Diamond system formulas', ['Vue 3'])).toBe('Games & Sports');
    expect(inferCategory('Knightfall', 'Chess analyzer', 'Stockfish evaluations', ['Vue 3'])).toBe('Games & Sports');
    expect(inferCategory('Spectral Suite', 'Harmonic explorer', 'AudioWorklet DSP chords', ['TypeScript'])).toBe('Audio & DSP');
    expect(inferCategory('OmniLearn', 'Learning system', 'Self-teaching spaced repetition', ['Vue 3'])).toBe('Learning');
    expect(inferCategory('iOS Lab', 'Apple apps', 'ARKit and Vision models', ['Swift', 'CoreML'])).toBe('Mobile & AI');
    expect(inferCategory('Lister', 'Todo engine', 'Desktop task hierarchy utility', ['Tauri'])).toBe('Desktop & Tools');
  });

  it('pickVersion finds version from STATUS or package.json', () => {
    const raw: RawProject = {
      dirName: 'test',
      status: 'Current Version: v0.14.0\nPhase: Production',
      entries: [],
      hasPagesWorkflow: false,
      children: [],
    };
    expect(pickVersion(raw)).toBe('0.14.0');
  });
});

describe('buildProject and buildProjects orchestration', () => {
  const dummyRaw: RawProject = {
    dirName: 'awesome-tool',
    readme: '# Awesome Tool\n> The fastest tool on the web.\n- **Speed**: Sub-second execution.',
    entries: ['package.json', 'src'],
    remoteUrl: 'https://github.com/St0lenThunda/awesome-tool.git',
    hasPagesWorkflow: true,
    commitCount: 42,
    lastCommit: '2026-10-15',
    pkg: { name: 'awesome-tool', version: '1.2.0', dependencies: { vue: '^3.0.0' } },
    children: [],
  };

  it('buildProject creates a complete ProjectItem', () => {
    const project = buildProject(dummyRaw);
    expect(project.id).toBe('awesome-tool');
    expect(project.title).toBe('Awesome Tool');
    expect(project.version).toBe('v1.2.0');
    expect(project.tagline).toBe('The fastest tool on the web.');
    expect(project.links.github).toBe('https://github.com/St0lenThunda/awesome-tool');
    expect(project.links.live).toBe('https://st0lenthunda.github.io/awesome-tool/');
    expect(project.metrics.some((m) => m.label === 'Commits' && m.value === '42')).toBe(true);
  });

  it('buildProjects applies overrides and excludes', () => {
    const projects = buildProjects(
      [dummyRaw, { ...dummyRaw, dirName: 'private-vault' }],
      {
        exclude: ['private-vault'],
        overrides: {
          'awesome-tool': { title: 'Overridden Tool', accentColor: '#ff0055', featured: true },
        },
      }
    );

    expect(projects.length).toBe(1);
    expect(projects[0].title).toBe('Overridden Tool');
    expect(projects[0].accentColor).toBe('#ff0055');
    expect(projects[0].featured).toBe(true);
  });

  it('extractSummary, extractLatestRelease, and scripts enrich dossier verbosity', () => {
    const readme = [
      '# Verbose App',
      'This application provides a real-time physics engine for interactive geometry exploration.',
      'It compiles modules into deterministic WebAssembly workers for zero-latency rendering.',
    ].join('\n\n');
    const changelog = `
# Changelog
## [v2.1.0] - 2026-12-01
- Added WebAssembly worker pipeline.
- Improved frame pacing under load.
## [v2.0.0] - 2026-10-01
- Initial release.
`;
    const summary = extractSummary(readme);
    expect(summary).toContain('real-time physics engine');
    expect(summary).toContain('WebAssembly workers');

    const release = extractLatestRelease(changelog);
    expect(release?.version).toBe('v2.1.0');
    expect(release?.notes).toEqual(['Added WebAssembly worker pipeline.', 'Improved frame pacing under load.']);

    const project = buildProject({
      dirName: 'verbose-app',
      readme,
      changelog,
      entries: ['package.json'],
      hasPagesWorkflow: false,
      pkg: { scripts: { dev: 'vite', build: 'vite build', test: 'vitest run' } },
      children: [],
    });
    expect(project.summary).toContain('real-time physics engine');
    expect(project.scripts).toEqual(['dev', 'build', 'test']);
    expect(project.latestRelease?.version).toBe('v2.1.0');
  });
});

describe('Dynamic Knowledge Graph Generation (buildGraph)', () => {
  it('buildGraph generates valid nodes and connecting links without orphans', () => {
    const p1 = buildProject({
      dirName: 'proj-one',
      readme: '# Project One\n> Tool one.\n- **Feature A**: Great feature.',
      entries: [],
      hasPagesWorkflow: false,
      pkg: { dependencies: { vue: '^3.0.0', typescript: '^5.0.0' } },
      children: [],
    });

    const p2 = buildProject({
      dirName: 'proj-two',
      readme: '# Project Two\n> Tool two.\n- **Feature B**: Another feature.',
      entries: [],
      hasPagesWorkflow: false,
      pkg: { dependencies: { vue: '^3.0.0', dexie: '^3.0.0' } },
      children: [],
    });

    const graph = buildGraph([p1, p2]);
    expect(graph.nodes.some((n) => n.id === 'proj-one' && n.type === 'project')).toBe(true);
    expect(graph.nodes.some((n) => n.id === 'proj-two' && n.type === 'project')).toBe(true);
    expect(graph.nodes.some((n) => n.type === 'doc')).toBe(true);

    // Shared tag 'vue-3' or 'vue3' should exist as a hub connecting both projects
    const tagNode = graph.nodes.find((n) => n.type === 'tag');
    expect(tagNode).toBeDefined();

    // Verify all links connect to existing nodes
    const nodeIds = new Set(graph.nodes.map((n) => n.id));
    for (const link of graph.links) {
      expect(nodeIds.has(link.source)).toBe(true);
      expect(nodeIds.has(link.target)).toBe(true);
    }
  });
});
