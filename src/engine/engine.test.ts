import { describe, expect, it } from 'vitest';
import { stepSimulation, type SimLink, type SimNode } from './forceSimulation';
import { computeVisibleIds, type FilterLink, type FilterNode, type FilterState } from './graphFilter';
import { matchesGroupQuery, parseStoredGroups, resolveNodeColor, DEFAULT_GROUPS } from './groups';
import { escapeHtml, renderMarkdown } from './markdown';
import { buildSearch, parseUrlState } from './urlState';

const node = (id: string, x: number, y: number): SimNode => ({ id, x, y, vx: 0, vy: 0, fx: null, fy: null, visible: true });
const cfg = { center: 0, repel: 480, linkDist: 100 };

describe('stepSimulation', () => {
  it('pushes two unlinked nodes apart', () => {
    const a = node('a', 0, 0);
    const b = node('b', 10, 0);
    stepSimulation([a, b], [], cfg);
    expect(b.x - a.x).toBeGreaterThan(10);
  });

  it('pulls linked nodes toward the resting distance', () => {
    const a = node('a', 0, 0);
    const b = node('b', 300, 0);
    const link: SimLink = { source: a, target: b, strength: 1 };
    stepSimulation([a, b], [link], { ...cfg, repel: 0 });
    expect(b.x - a.x).toBeLessThan(300);
  });

  it('keeps pinned nodes at their pinned position', () => {
    const a = { ...node('a', 0, 0), fx: 50, fy: 60 };
    const b = node('b', 5, 5);
    stepSimulation([a, b], [], cfg);
    expect([a.x, a.y]).toEqual([50, 60]);
  });

  it('ignores hidden nodes', () => {
    const a = node('a', 0, 0);
    const b = { ...node('b', 10, 0), visible: false };
    stepSimulation([a, b], [], cfg);
    expect(b.x).toBe(10);
    expect(a.x).toBe(0);
  });
});

const nodes: FilterNode[] = [
  { id: 'p1', label: 'Alpha', description: 'web thing', type: 'project', category: 'Web' },
  { id: 'p2', label: 'Beta', description: 'audio thing', type: 'project', category: 'Audio' },
  { id: 'd1', label: 'Alpha Doc', description: 'doc', type: 'doc', projectId: 'p1' },
  { id: 't1', label: '#tag', description: 'tag', type: 'tag' },
  { id: 's1', label: 'Sat', description: 'sat', type: 'satellite' },
];
const links: FilterLink[] = [
  { source: 'p1', target: 'd1' },
  { source: 'p1', target: 't1' },
  { source: 't1', target: 's1' },
];
const base: FilterState = { query: '', showTags: true, showModules: true, showSatellites: true, category: 'All', focusId: null };

describe('computeVisibleIds', () => {
  it('shows everything by default', () => {
    expect(computeVisibleIds(nodes, links, base).size).toBe(5);
  });

  it('filters by category, keeping connected docs, tags and satellites', () => {
    const ids = computeVisibleIds(nodes, links, { ...base, category: 'Web' });
    expect([...ids].sort()).toEqual(['d1', 'p1', 's1', 't1']);
  });

  it('hides unconnected tags when their category is filtered out', () => {
    const ids = computeVisibleIds(nodes, links, { ...base, category: 'Audio' });
    expect([...ids]).toEqual(['p2']);
  });

  it('respects type toggles and search', () => {
    expect(computeVisibleIds(nodes, links, { ...base, showTags: false }).has('t1')).toBe(false);
    expect([...computeVisibleIds(nodes, links, { ...base, query: 'beta' })]).toEqual(['p2']);
  });

  it('focus limits to the node and its neighbours', () => {
    const ids = computeVisibleIds(nodes, links, { ...base, focusId: 't1' });
    expect([...ids].sort()).toEqual(['p1', 's1', 't1']);
  });
});

describe('groups', () => {
  const n = { label: 'Lattice', description: 'pool', type: 'project' as const, category: 'Physics & Sports' };
  it('matches type, category and text queries', () => {
    expect(matchesGroupQuery(n, 'type:project')).toBe(true);
    expect(matchesGroupQuery(n, 'category:physics')).toBe(true);
    expect(matchesGroupQuery(n, 'latt')).toBe(true);
    expect(matchesGroupQuery(n, '')).toBe(false);
  });
  it('uses the first matching group, else the base colour', () => {
    const groups = [{ id: '1', query: 'category:physics', color: '#10b981' }];
    expect(resolveNodeColor(n, '#000000', groups)).toBe('#10b981');
    expect(resolveNodeColor({ ...n, category: 'Other' }, '#000000', groups)).toBe('#000000');
  });
  it('falls back to defaults for bad storage and drops invalid colours', () => {
    expect(parseStoredGroups('not json')).toEqual(DEFAULT_GROUPS);
    expect(parseStoredGroups(JSON.stringify([{ id: 'a', query: 'x', color: 'red' }]))).toEqual([]);
  });
});

describe('markdown', () => {
  it('escapes HTML', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
    expect(renderMarkdown('<script>alert(1)</script>')).not.toContain('<script>');
  });
  it('renders headings, lists, bold and code without touching asterisks in code', () => {
    const html = renderMarkdown('# Title\n\n- **bold** item\n- `*_x*` code\n\n> quote');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<li><strong>bold</strong> item</li>');
    expect(html).toContain('<code>*_x*</code>');
    expect(html).toContain('<blockquote>quote</blockquote>');
  });
  it('only links http(s) urls', () => {
    expect(renderMarkdown('[a](https://x.dev)')).toContain('href="https://x.dev"');
    expect(renderMarkdown('[a](javascript:alert(1))')).not.toContain('href');
  });
});

describe('urlState', () => {
  const valid = { categories: ['Audio & DSP'], projects: ['lattice'] };
  it('round-trips state and omits defaults', () => {
    const state = { view: 'bento' as const, category: 'Audio & DSP', project: 'lattice' };
    expect(parseUrlState(buildSearch(state), valid)).toEqual(state);
    expect(buildSearch({ view: 'graph', category: 'All', project: null })).toBe('');
  });
  it('ignores unknown values', () => {
    expect(parseUrlState('?category=Nope&project=zzz&view=x', valid)).toEqual({ view: 'graph', category: 'All', project: null });
  });
});

