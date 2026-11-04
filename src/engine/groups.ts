/**
 * @file groups.ts
 * @description Obsidian-style "Groups": each group is a search query plus a colour.
 * The first group whose query matches a node decides that node's colour.
 * Supported query syntax:
 *   - `type:tag` / `type:project` / `type:doc` / `type:satellite`
 *   - `category:audio` (substring match on the node's category)
 *   - anything else: substring match on label or description
 */
import type { NodeKind } from './graphFilter';

export interface NodeGroup {
  id: string;
  query: string;
  color: string;
}

/** The node fields a group query can inspect. */
export interface GroupableNode {
  label: string;
  description: string;
  type: NodeKind;
  category?: string;
}

/** Local-first persistence key (bump the suffix if the stored shape changes). */
export const GROUPS_STORAGE_KEY = 'portfolio.graph.groups.v1';

/** Defaults give the legend meaning out of the box: one colour per project family. */
export const DEFAULT_GROUPS: NodeGroup[] = [
  { id: 'g-web', query: 'category:web', color: '#06b6d4' },
  { id: 'g-audio', query: 'category:audio', color: '#ec4899' },
  { id: 'g-desktop', query: 'category:desktop', color: '#f59e0b' },
  { id: 'g-physics', query: 'category:physics', color: '#10b981' },
  { id: 'g-mobile', query: 'category:mobile', color: '#38bdf8' },
  { id: 'g-tags', query: 'type:tag', color: '#a855f7' },
];

/**
 * Tests a node against one group query. An empty query matches nothing, so a freshly
 * added (blank) group does not recolour the whole graph.
 */
export function matchesGroupQuery(node: GroupableNode, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return false;
  if (query.startsWith('type:')) return node.type === query.slice(5).trim();
  if (query.startsWith('category:')) return (node.category ?? '').toLowerCase().includes(query.slice(9).trim());
  return node.label.toLowerCase().includes(query) || node.description.toLowerCase().includes(query);
}

/** Returns the colour of the first matching group, or the node's own colour. */
export function resolveNodeColor(node: GroupableNode, baseColor: string, groups: NodeGroup[]): string {
  const hit = groups.find((g) => matchesGroupQuery(node, g.query));
  return hit ? hit.color : baseColor;
}

/** Hex colours only: anything else could be smuggled into canvas/CSS from storage. */
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/**
 * Safely parses groups saved in localStorage. Falls back to defaults on any problem.
 */
export function parseStoredGroups(raw: string | null): NodeGroup[] {
  if (!raw) return DEFAULT_GROUPS.map((g) => ({ ...g }));
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('not an array');
    const groups: NodeGroup[] = [];
    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const { id, query, color } = item as Record<string, unknown>;
      if (typeof id === 'string' && typeof query === 'string' && typeof color === 'string' && HEX_COLOR.test(color)) {
        groups.push({ id, query, color });
      }
    }
    return groups;
  } catch {
    return DEFAULT_GROUPS.map((g) => ({ ...g }));
  }
}

