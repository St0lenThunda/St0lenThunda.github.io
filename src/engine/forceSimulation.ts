/**
 * @file forceSimulation.ts
 * @description Pure force-directed physics step for the knowledge graph.
 * No DOM, no canvas: it only mutates the numbers on the nodes it is given, which
 * makes it trivial to unit test (see forceSimulation.test.ts).
 */

/** Minimal physical body. Rendering data lives in richer types that extend this. */
export interface SimNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Pinned X (set while the user drags a node). `null` means "free to move". */
  fx: number | null;
  /** Pinned Y (see `fx`). */
  fy: number | null;
  /** Hidden nodes are skipped entirely by the simulation. */
  visible: boolean;
}

/** A spring between two bodies. */
export interface SimLink<N extends SimNode = SimNode> {
  source: N;
  target: N;
  /** 0..1 multiplier on spring stiffness. */
  strength: number;
}

/** User-tunable forces (mirrors Obsidian's "Forces" panel). */
export interface ForceConfig {
  /** Pull toward the origin. */
  center: number;
  /** Coulomb-style push between every pair of nodes. */
  repel: number;
  /** Resting length of each link spring, in world pixels. */
  linkDist: number;
}

/** Velocity retained each tick; <1 acts as friction so the graph settles. */
export const FRICTION = 0.88;
/** Pairs further apart than this (world px) ignore each other, which keeps the O(n²) loop cheap. */
const REPEL_RANGE = 400;
/** Scales the repel slider into a usable inverse-square force. */
const REPEL_SCALE = 8;
/** Scales the center slider into a gentle spring toward the origin. */
const CENTER_SCALE = 0.02;
/** Hooke's-law spring constant for links. */
const SPRING_K = 0.03;

/**
 * Advances the simulation by one tick.
 * @param nodes - All nodes (hidden ones are ignored).
 * @param links - All links (links touching a hidden node are ignored).
 * @param cfg - Current force settings.
 */
export function stepSimulation<N extends SimNode>(nodes: N[], links: SimLink<N>[], cfg: ForceConfig): void {
  const active = nodes.filter((n) => n.visible);

  // 1. Centering force keeps disconnected clusters from drifting off screen.
  for (const n of active) {
    if (n.fx !== null) continue;
    n.vx -= n.x * cfg.center * CENTER_SCALE;
    n.vy -= n.y * cfg.center * CENTER_SCALE;
  }

  // 2. Many-body repulsion: force falls off with the square of distance.
  for (let i = 0; i < active.length; i++) {
    const a = active[i];
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distSq = dx * dx + dy * dy + 1; // +1 avoids dividing by zero for overlapping nodes
      const dist = Math.sqrt(distSq);
      if (dist >= REPEL_RANGE) continue;
      const force = (cfg.repel * REPEL_SCALE) / distSq;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      if (a.fx === null) { a.vx -= fx; a.vy -= fy; }
      if (b.fx === null) { b.vx += fx; b.vy += fy; }
    }
  }

  // 3. Link springs pull connected nodes toward their resting distance.
  for (const link of links) {
    if (!link.source.visible || !link.target.visible) continue;
    const dx = link.target.x - link.source.x;
    const dy = link.target.y - link.source.y;
    const dist = Math.hypot(dx, dy) || 1;
    const force = (dist - cfg.linkDist) * SPRING_K * link.strength;
    const fx = (dx / dist) * force;
    const fy = (dy / dist) * force;
    if (link.source.fx === null) { link.source.vx += fx; link.source.vy += fy; }
    if (link.target.fx === null) { link.target.vx -= fx; link.target.vy -= fy; }
  }

  // 4. Integrate: pinned nodes snap to the pointer, free nodes coast with friction.
  for (const n of active) {
    if (n.fx !== null && n.fy !== null) {
      n.x = n.fx;
      n.y = n.fy;
      n.vx = 0;
      n.vy = 0;
    } else {
      n.vx *= FRICTION;
      n.vy *= FRICTION;
      n.x += n.vx;
      n.y += n.vy;
    }
  }
}

