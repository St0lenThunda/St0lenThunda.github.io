/**
 * @file projects.ts
 * @description The project registry (SSOT for all content). It is no longer hand-written:
 * `npm run ingest` scans the Development folder and writes `generated/projects.json`.
 * Add a folder (with a README) next to this repo, re-run dev/build, and it appears here,
 * in the graph, in the grid and in the category chips.
 */
import generated from './generated/projects.json';
import type { ProjectItem } from './projectTypes';

export type { ProjectChild, ProjectHighlight, ProjectItem, ProjectLinks, ProjectMetric } from './projectTypes';

interface GeneratedFile {
  generatedAt: string;
  projects: ProjectItem[];
}

const file = generated as unknown as GeneratedFile;

/** All ingested projects, featured first. */
export const PROJECTS: ProjectItem[] = file.projects;
/** ISO timestamp of the last ingestion run. */
export const INGESTED_AT: string = file.generatedAt;
