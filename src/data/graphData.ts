/**
 * @file graphData.ts
 * @description The graph is derived from the project registry (see engine/graphBuilder.ts),
 * so it can never drift from the content: one source of truth, two views.
 */
import { buildGraph } from '../engine/graphBuilder';
import { PROJECTS } from './projects';

export type { GraphDataset, GraphLink, GraphNode } from './graphTypes';

export const GRAPH_DATA = buildGraph(PROJECTS);
