/**
 * @file projectTypes.ts
 * @description Shape of a portfolio project. These objects are produced by the ingestion
 * engine (`engine/ingest.ts`) from the folders in the Development directory.
 */

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectHighlight {
  title: string;
  description: string;
}

export interface ProjectLinks {
  live?: string;
  github?: string;
  docs?: string;
}

/** A sub-project found inside a "collection" folder (e.g. one app inside "IOS Training"). */
export interface ProjectChild {
  name: string;
  tech: string[];
  url?: string;
}

export interface ProjectRelease {
  version: string;
  notes: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  /** Verbose architectural summary extracted from README/STATUS. */
  summary?: string;
  /** Free-form so new kinds of projects create new categories automatically. */
  category: string;
  badge: string;
  featured: boolean;
  status: string;
  version: string;
  accentColor: string;
  glowColor: string;
  techStack: string[];
  /** Lower-case slugs of the tech stack plus cross-cutting tags; shared tags become graph hubs. */
  tags: string[];
  metrics: ProjectMetric[];
  highlights: ProjectHighlight[];
  /** Available npm/project scripts (e.g., dev, build, test). */
  scripts?: string[];
  /** Latest release notes parsed from CHANGELOG.md. */
  latestRelease?: ProjectRelease;
  links: ProjectLinks;
  children?: ProjectChild[];
  readmeMarkdown: string;
}

