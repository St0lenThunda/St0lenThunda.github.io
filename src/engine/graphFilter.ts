/**
 * @file graphFilter.ts
 * @description Pure visibility rules for the knowledge graph: search text, node-type
 * toggles, the global category filter, and "focus" (a node plus its neighbours).
 */

export type NodeKind = 'project' | 'doc' | 'tag' | 'satellite';

/** The subset of a graph node the filter needs. */
export interface FilterNode {
  id: string;
  label: string;
  description: string;
  type: NodeKind;
  projectId?: string;
  category?: string;
}

/** A link expressed with node ids (the sim uses object references; the filter uses ids). */
export interface FilterLink {
  source: string;
  target: string;
}

export interface FilterState {
  /** Free-text search (matches label and description). */
  query: string;
  showTags: boolean;
  showModules: boolean;
  showSatellites: boolean;
  /** "All" or a project category such as "Audio & DSP". */
  category: string;
  /** When set, only this node and its direct neighbours may be visible. */
  focusId: string | null;
}

/**
 * Resolves each node's category. Doc nodes inherit from their parent project;
 * tags and satellites have none.
 * @returns Map of node id → category (only for nodes that have one).
 */
export function resolveCategories(nodes: FilterNode[]): Map<string, string> {
  const projectCategory = new Map<string, string>();
  for (const n of nodes) {
    if (n.type === 'project' && n.category) projectCategory.set(n.id, n.category);
  }
  const result = new Map<string, string>();
  for (const n of nodes) {
    const category = n.category ?? (n.projectId ? projectCategory.get(n.projectId) : undefined);
    if (category) result.set(n.id, category);
  }
  return result;
}

/**
 * Decides which nodes are visible.
 * @returns The set of visible node ids.
 */
export function computeVisibleIds(nodes: FilterNode[], links: FilterLink[], state: FilterState): Set<string> {
  const query = state.query.trim().toLowerCase();
  const categories = resolveCategories(nodes);
  const byId = new Map(nodes.map((n) => [n.id, n]));

  const neighbours = new Map<string, Set<string>>();
  for (const l of links) {
    if (!neighbours.has(l.source)) neighbours.set(l.source, new Set());
    if (!neighbours.has(l.target)) neighbours.set(l.target, new Set());
    neighbours.get(l.source)?.add(l.target);
    neighbours.get(l.target)?.add(l.source);
  }

  const typeAllowed = (n: FilterNode): boolean =>
    !((n.type === 'tag' && !state.showTags) ||
      (n.type === 'doc' && !state.showModules) ||
      (n.type === 'satellite' && !state.showSatellites));

  const queryAllowed = (n: FilterNode): boolean =>
    !query || n.label.toLowerCase().includes(query) || n.description.toLowerCase().includes(query);

  // Pass 1: projects and docs are matched against the category directly.
  const inCategory = new Set<string>();
  for (const n of nodes) {
    if (n.type !== 'project' && n.type !== 'doc') continue;
    if (state.category === 'All' || categories.get(n.id) === state.category) inCategory.add(n.id);
  }
  // Pass 2: tags then satellites survive only if they touch something already in the category.
  // (Order matters: satellites often hang off tags, so tags must be resolved first.)
  if (state.category !== 'All') {
    for (const kind of ['tag', 'satellite'] as const) {
      for (const n of nodes) {
        if (n.type !== kind) continue;
        const touches = [...(neighbours.get(n.id) ?? [])].some((id) => inCategory.has(id));
        if (touches) inCategory.add(n.id);
      }
    }
  } else {
    for (const n of nodes) inCategory.add(n.id);
  }

  const focusAllowed = state.focusId
    ? new Set<string>([state.focusId, ...(neighbours.get(state.focusId) ?? [])])
    : null;

  const visible = new Set<string>();
  for (const n of byId.values()) {
    if (!typeAllowed(n) || !queryAllowed(n) || !inCategory.has(n.id)) continue;
    if (focusAllowed && !focusAllowed.has(n.id)) continue;
    visible.add(n.id);
  }
  return visible;
}

