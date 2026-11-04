/**
 * @file graphBuilder.ts
 * @description Derives the Obsidian-style knowledge graph from the project registry, so a new
 * project folder automatically becomes a node with its own satellites and shared tag hubs.
 *   - project  → one node per project (size grows with tech breadth; featured gets a ring)
 *   - doc      → highlights (and sub-projects of collections)
 *   - tag      → technologies shared by 2+ projects: hubs that connect projects
 *   - satellite→ technologies unique to one project, orbiting it
 */
import type { GraphDataset, GraphLink, GraphNode } from '../data/graphTypes';
import type { ProjectItem } from '../data/projectTypes';
import { pickAccent, slugify } from './ingest';

/** Max doc nodes per project, so large collections don't flood the graph. */
const MAX_DOCS_PER_PROJECT = 6;
/** Max satellites per project and overall, keeping the outer ring readable. */
const MAX_SATELLITES_PER_PROJECT = 2;
const MAX_SATELLITES_TOTAL = 16;
const SATELLITE_COLOR = '#94a3b8';

const truncate = (s: string, n: number): string => (s.length <= n ? s : `${s.slice(0, n - 1)}…`);

/**
 * Builds nodes and links for the given projects.
 * @param projects - Ingested project registry.
 */
export function buildGraph(projects: ProjectItem[]): GraphDataset {
  const nodes: GraphNode[] = [];
  const links: GraphLink[] = [];

  // Count how many projects use each tag to decide hub (2+) versus satellite (1).
  const tagUsers = new Map<string, string[]>();
  for (const p of projects) {
    for (const tag of new Set(p.tags)) tagUsers.set(tag, [...(tagUsers.get(tag) ?? []), p.id]);
  }

  for (const p of projects) {
    nodes.push({
      id: p.id,
      label: p.title,
      group: p.category,
      color: p.accentColor,
      size: 9 + (p.featured ? 4 : 0) + Math.min(3, Math.floor(p.techStack.length / 3)),
      projectId: p.id,
      category: p.category,
      description: p.tagline,
      type: 'project',
      isFlagship: p.featured,
    });

    const docs = [
      ...p.highlights.map((h) => ({ label: h.title, description: h.description })),
      ...(p.children ?? []).map((c) => ({ label: c.name, description: c.tech.join(' · ') || 'Sub-project' })),
    ].slice(0, MAX_DOCS_PER_PROJECT);
    docs.forEach((d, i) => {
      const id = `${p.id}::doc${i}`;
      nodes.push({ id, label: truncate(d.label, 24), group: 'doc', color: p.accentColor, size: 6, projectId: p.id, description: d.description || p.tagline, type: 'doc' });
      links.push({ source: p.id, target: id, strength: 1 });
    });
  }

  // Shared tags become hubs that pull related projects together.
  for (const [tag, users] of tagUsers) {
    if (users.length < 2) continue;
    const id = `tag::${tag}`;
    nodes.push({
      id,
      label: `#${tag}`,
      group: 'tag',
      color: pickAccent(tag),
      size: 6 + Math.min(users.length, 4),
      description: `Shared by ${users.length} projects`,
      type: 'tag',
    });
    users.forEach((u) => links.push({ source: id, target: u, strength: 0.8 }));
  }

  // Tags used once orbit their project as satellites (rarest first isn't needed: order is stable).
  let satellites = 0;
  for (const p of projects) {
    let perProject = 0;
    for (const tech of p.techStack) {
      const tag = slugify(tech);
      if ((tagUsers.get(tag)?.length ?? 0) !== 1) continue;
      if (perProject >= MAX_SATELLITES_PER_PROJECT || satellites >= MAX_SATELLITES_TOTAL) break;
      const id = `sat::${p.id}::${tag}`;
      nodes.push({ id, label: tech, group: 'satellite', color: SATELLITE_COLOR, size: 4, description: `${tech} — used in ${p.title}`, type: 'satellite' });
      links.push({ source: id, target: p.id, strength: 0.5 });
      perProject++;
      satellites++;
    }
  }

  return { nodes, links };
}

