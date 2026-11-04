/**
 * @file graphTypes.ts
 * @description Types for the knowledge-graph dataset (generated from the project registry).
 */
import type { NodeKind } from '../engine/graphFilter';

export interface GraphNode {
  id: string;
  label: string;
  /** Category name for projects, otherwise the node kind. */
  group: string;
  color: string;
  size: number;
  projectId?: string;
  category?: string;
  description: string;
  type: NodeKind;
  isFlagship?: boolean;
}

export interface GraphLink {
  source: string;
  target: string;
  strength?: number;
}

export interface GraphDataset {
  nodes: GraphNode[];
  links: GraphLink[];
}

