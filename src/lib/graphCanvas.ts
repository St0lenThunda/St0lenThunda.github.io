/**
 * @file graphCanvas.ts
 * @description Canvas renderer + pointer interaction for the knowledge graph.
 * Owns the camera (pan/zoom/pinch), drag-to-pin nodes, hover highlighting, tooltip
 * and the animation loop. It knows nothing about the settings panel: the panel calls
 * its public methods (setForces, setGroups, setVisibleIds ...).
 */
import type { GraphDataset } from '../data/graphData';
import { stepSimulation, type ForceConfig, type SimLink, type SimNode } from '../engine/forceSimulation';
import { resolveCategories, type NodeKind } from '../engine/graphFilter';
import { resolveNodeColor, type NodeGroup } from '../engine/groups';

/** A node with both physics and rendering data. */
export interface GraphSimNode extends SimNode {
  label: string;
  baseColor: string;
  color: string;
  baseSize: number;
  description: string;
  type: NodeKind;
  projectId?: string;
  category?: string;
  isFlagship: boolean;
}

export interface TooltipElements {
  root: HTMLElement;
  title: HTMLElement;
  desc: HTMLElement;
  hint: HTMLElement;
}

export interface GraphCanvasOptions {
  canvas: HTMLCanvasElement;
  tooltip: TooltipElements;
  data: GraphDataset;
  /** Called when a node is clicked/tapped (not dragged). */
  onActivate: (node: GraphSimNode) => void;
}

/** Pointer movement (px) below which a press counts as a click rather than a drag. */
const CLICK_SLOP = 5;
const MIN_SCALE = 0.3;
const MAX_SCALE = 3;
/** Frames of silent physics run before first paint so the graph appears already settled. */
const PREWARM_TICKS = 300;

export class GraphCanvas {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly tooltip: TooltipElements;
  private readonly onActivate: (node: GraphSimNode) => void;
  private readonly nodes: GraphSimNode[];
  private readonly links: SimLink<GraphSimNode>[];
  private readonly neighbourIds = new Map<string, Set<string>>();
  private readonly resizeObserver: ResizeObserver;

  private forces: ForceConfig = { center: 0.03, repel: 480, linkDist: 110 };
  private nodeSizeMult = 1;
  private linkThickness = 1;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private camera = { x: 0, y: 0, scale: 1 };

  private hovered: GraphSimNode | null = null;
  private dragged: GraphSimNode | null = null;
  private panning = false;
  private panOrigin = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private moved = false;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchDistance = 0;

  private raf = 0;
  private destroyed = false;

  constructor(opts: GraphCanvasOptions) {
    const ctx = opts.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not supported in this browser');
    this.canvas = opts.canvas;
    this.ctx = ctx;
    this.tooltip = opts.tooltip;
    this.onActivate = opts.onActivate;

    // Build simulation nodes with concentric starting rings (tags inner, satellites outer).
    const categories = resolveCategories(opts.data.nodes);
    const byId = new Map<string, GraphSimNode>();
    this.nodes = opts.data.nodes.map((n, idx) => {
      let radius = 220 + Math.random() * 80;
      let angle = (idx / opts.data.nodes.length) * Math.PI * 2;
      if (n.type === 'satellite') {
        radius = 420 + (idx % 5) * 35;
        angle = (idx / 10) * Math.PI * 2 + 0.3;
      } else if (n.type === 'project') {
        radius = 160 + (idx % 3) * 60;
      } else if (n.type === 'tag') {
        radius = 90 + Math.random() * 50;
      }
      const simNode: GraphSimNode = {
        id: n.id,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        fx: null,
        fy: null,
        visible: true,
        label: n.label,
        baseColor: n.color,
        color: n.color,
        baseSize: n.size,
        description: n.description,
        type: n.type,
        projectId: n.projectId,
        category: categories.get(n.id),
        isFlagship: Boolean(n.isFlagship),
      };
      byId.set(n.id, simNode);
      return simNode;
    });

    this.links = [];
    for (const l of opts.data.links) {
      const source = byId.get(l.source);
      const target = byId.get(l.target);
      if (!source || !target) continue;
      this.links.push({ source, target, strength: l.strength ?? 1 });
      if (!this.neighbourIds.has(source.id)) this.neighbourIds.set(source.id, new Set());
      if (!this.neighbourIds.has(target.id)) this.neighbourIds.set(target.id, new Set());
      this.neighbourIds.get(source.id)?.add(target.id);
      this.neighbourIds.get(target.id)?.add(source.id);
    }

    for (let i = 0; i < PREWARM_TICKS; i++) stepSimulation(this.nodes, this.links, this.forces);

    // touch-action:none stops the browser hijacking drags for page scroll on touch screens.
    this.canvas.style.touchAction = 'none';
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointercancel', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });

    // ResizeObserver also fires when a hidden section becomes visible, fixing the 0×0 canvas case.
    this.resizeObserver = new ResizeObserver(() => this.resize());
    if (this.canvas.parentElement) this.resizeObserver.observe(this.canvas.parentElement);
    this.resize();

    this.raf = requestAnimationFrame(this.frame);
  }

  // ---------------------------------------------------------------- public API

  /** Updates one or more forces. */
  setForces(partial: Partial<ForceConfig>): void {
    this.forces = { ...this.forces, ...partial };
  }

  /** Updates node size multiplier and/or link thickness. */
  setDisplay(partial: { nodeSize?: number; linkThickness?: number }): void {
    if (partial.nodeSize !== undefined) this.nodeSizeMult = partial.nodeSize;
    if (partial.linkThickness !== undefined) this.linkThickness = partial.linkThickness;
  }

  /** Re-colours nodes using the given groups. */
  setGroups(groups: NodeGroup[]): void {
    for (const n of this.nodes) n.color = resolveNodeColor(n, n.baseColor, groups);
  }

  /**
   * Applies a visibility set from the filter engine.
   * @returns Counts of visible nodes and links, for the status bar.
   */
  setVisibleIds(ids: Set<string>): { nodes: number; links: number } {
    for (const n of this.nodes) n.visible = ids.has(n.id);
    if (this.hovered && !this.hovered.visible) this.setHovered(null);
    const links = this.links.filter((l) => l.source.visible && l.target.visible).length;
    return { nodes: ids.size, links };
  }

  /** Kicks every node with a random velocity (Obsidian's "Animate"). */
  impulse(): void {
    for (const n of this.nodes) {
      n.vx += (Math.random() - 0.5) * 14;
      n.vy += (Math.random() - 0.5) * 14;
    }
  }

  /** Recentres and refits the camera. */
  resetView(): void {
    this.camera = { x: this.width / 2, y: this.height / 2, scale: this.fitScale() };
  }

  /** Zooms about the canvas centre (used by the +/− buttons). */
  zoomBy(factor: number): void {
    this.zoomAt(this.width / 2, this.height / 2, factor);
  }

  /** Stops the loop and removes listeners. */
  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('wheel', this.onWheel);
  }

  // ------------------------------------------------------------------ internals

  private fitScale(): number {
    return Math.min(Math.max(Math.min(this.width, this.height) / 900, 0.45), 1.1);
  }

  private resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return; // hidden: keep previous size
    const first = this.width === 0;
    const dx = rect.width - this.width;
    const dy = rect.height - this.height;
    this.width = rect.width;
    this.height = rect.height;
    this.dpr = window.devicePixelRatio || 1;
    // Backing store is scaled by devicePixelRatio so lines stay crisp on retina screens.
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    if (first) this.resetView();
    else {
      this.camera.x += dx / 2;
      this.camera.y += dy / 2;
    }
  }

  private isVisible(): boolean {
    return this.width > 0 && this.canvas.offsetParent !== null;
  }

  private frame = (): void => {
    if (this.destroyed) return;
    if (this.isVisible()) {
      stepSimulation(this.nodes, this.links, this.forces);
      this.draw();
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  private toWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: (clientX - rect.left - this.camera.x) / this.camera.scale, y: (clientY - rect.top - this.camera.y) / this.camera.scale };
  }

  private toScreen(wx: number, wy: number): { x: number; y: number } {
    return { x: wx * this.camera.scale + this.camera.x, y: wy * this.camera.scale + this.camera.y };
  }

  private nodeAt(wx: number, wy: number): GraphSimNode | null {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i];
      if (!n.visible) continue;
      // +4 gives a forgiving hit area; touch gets extra because fingers are blunt.
      const hit = n.baseSize * this.nodeSizeMult + 4;
      if (Math.hypot(n.x - wx, n.y - wy) <= hit) return n;
    }
    return null;
  }

  private zoomAt(sx: number, sy: number, factor: number): void {
    const next = Math.min(Math.max(this.camera.scale * factor, MIN_SCALE), MAX_SCALE);
    const ratio = next / this.camera.scale;
    // Keep the world point under the cursor fixed while scaling.
    this.camera.x = sx - (sx - this.camera.x) * ratio;
    this.camera.y = sy - (sy - this.camera.y) * ratio;
    this.camera.scale = next;
  }

  private setHovered(node: GraphSimNode | null): void {
    this.hovered = node;
    const t = this.tooltip;
    if (!node) {
      t.root.classList.add('opacity-0');
      this.canvas.style.cursor = '';
      return;
    }
    t.title.textContent = node.label;
    t.title.style.setProperty('--dot', node.color);
    t.desc.textContent = node.description;
    t.hint.textContent = node.type === 'project' || node.type === 'doc' ? 'Click to open documentation ↗' : 'Click to focus its connections';
    t.root.classList.remove('opacity-0');
    this.canvas.style.cursor = 'pointer';
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.canvas.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      // Second finger: switch from drag/pan to pinch-zoom.
      this.releaseDrag();
      this.panning = false;
      const [a, b] = [...this.pointers.values()];
      this.pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
      return;
    }
    this.downAt = { x: e.clientX, y: e.clientY };
    this.moved = false;
    const world = this.toWorld(e.clientX, e.clientY);
    const hit = this.nodeAt(world.x, world.y);
    if (hit) {
      this.dragged = hit;
      hit.fx = hit.x;
      hit.fy = hit.y;
    } else {
      this.panning = true;
      this.panOrigin = { x: e.clientX - this.camera.x, y: e.clientY - this.camera.y };
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = this.canvas.getBoundingClientRect();
      if (this.pinchDistance > 0) this.zoomAt((a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top, distance / this.pinchDistance);
      this.pinchDistance = distance;
      return;
    }
    if (Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y) > CLICK_SLOP) this.moved = this.moved || this.pointers.size > 0;
    if (this.dragged) {
      const world = this.toWorld(e.clientX, e.clientY);
      this.dragged.fx = world.x;
      this.dragged.fy = world.y;
    } else if (this.panning) {
      this.camera.x = e.clientX - this.panOrigin.x;
      this.camera.y = e.clientY - this.panOrigin.y;
    } else if (e.pointerType === 'mouse') {
      const world = this.toWorld(e.clientX, e.clientY);
      const hit = this.nodeAt(world.x, world.y);
      if (hit !== this.hovered) this.setHovered(hit);
      if (hit) {
        const p = this.toScreen(hit.x, hit.y);
        this.tooltip.root.style.left = `${p.x}px`;
        this.tooltip.root.style.top = `${p.y - 48}px`;
      }
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    const wasSingle = this.pointers.size === 1;
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinchDistance = 0;
    if (wasSingle && !this.moved && this.dragged) this.onActivate(this.dragged);
    this.releaseDrag();
    this.panning = false;
  };

  private onPointerLeave = (): void => {
    if (!this.dragged && !this.panning) this.setHovered(null);
  };

  private releaseDrag(): void {
    if (this.dragged) {
      this.dragged.fx = null;
      this.dragged.fy = null;
      this.dragged = null;
    }
  }

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    this.zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.1 : 0.9);
  };

  private draw(): void {
    const { ctx, camera } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.save();
    ctx.translate(camera.x, camera.y);
    ctx.scale(camera.scale, camera.scale);

    // Hovering lights up the node and its neighbours and dims everything else.
    const lit = new Set<string>();
    if (this.hovered) {
      lit.add(this.hovered.id);
      this.neighbourIds.get(this.hovered.id)?.forEach((id) => lit.add(id));
    }

    for (const l of this.links) {
      if (!l.source.visible || !l.target.visible) continue;
      const highlighted = this.hovered !== null && lit.has(l.source.id) && lit.has(l.target.id);
      const dimmed = this.hovered !== null && !highlighted;
      ctx.beginPath();
      ctx.moveTo(l.source.x, l.source.y);
      ctx.lineTo(l.target.x, l.target.y);
      ctx.strokeStyle = highlighted ? '#06b6d4' : dimmed ? '#334155' : '#475569';
      ctx.lineWidth = (highlighted ? 2 : dimmed ? 0.5 : 1) * this.linkThickness;
      ctx.globalAlpha = highlighted ? 0.85 : dimmed ? 0.08 : 0.28;
      ctx.stroke();
    }

    for (const n of this.nodes) {
      if (!n.visible) continue;
      const isHover = n === this.hovered;
      const dimmed = this.hovered !== null && !lit.has(n.id);
      const radius = n.baseSize * this.nodeSizeMult;
      ctx.beginPath();
      ctx.arc(n.x, n.y, isHover ? radius * 1.3 : radius, 0, Math.PI * 2);
      ctx.fillStyle = dimmed ? '#1e293b' : n.color;
      ctx.globalAlpha = dimmed ? 0.2 : isHover ? 1 : 0.85;
      ctx.shadowBlur = dimmed ? 0 : isHover ? 18 : 6;
      ctx.shadowColor = n.color;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (n.isFlagship && !dimmed) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius + 3, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.6;
        ctx.stroke();
      }

      if (!dimmed && (camera.scale > 0.65 || n.isFlagship || lit.has(n.id))) {
        ctx.font = `${isHover ? 'bold 11px' : '10px'} system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = isHover ? '#ffffff' : '#cbd5e1';
        ctx.globalAlpha = isHover ? 1 : 0.8;
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + radius + 11);
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
