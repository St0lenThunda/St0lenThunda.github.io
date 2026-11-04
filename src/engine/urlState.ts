/**
 * @file urlState.ts
 * @description Pure helpers that map the portfolio's shareable state to and from the
 * URL query string (`?view=bento&category=Audio%20%26%20DSP&project=lattice`).
 * Deep links let a bookmarked URL land exactly where the visitor left off.
 */

export type ViewMode = 'graph' | 'bento';

export interface PortfolioState {
  view: ViewMode;
  /** "All" or a project category. */
  category: string;
  /** Id of the project whose dossier is open, or `null`. */
  project: string | null;
}

export const DEFAULT_STATE: PortfolioState = { view: 'graph', category: 'All', project: null };

/** What the URL is allowed to reference; unknown values fall back to defaults. */
export interface UrlValidation {
  categories: string[];
  projects: string[];
}

/** Reads state from a query string, ignoring anything unrecognised. */
export function parseUrlState(search: string, valid: UrlValidation): PortfolioState {
  const params = new URLSearchParams(search);
  const category = params.get('category');
  const project = params.get('project');
  return {
    view: params.get('view') === 'bento' ? 'bento' : 'graph',
    category: category && valid.categories.includes(category) ? category : 'All',
    project: project && valid.projects.includes(project) ? project : null,
  };
}

/** Serialises state, omitting defaults so the clean URL stays clean. */
export function buildSearch(state: PortfolioState): string {
  const params = new URLSearchParams();
  if (state.view !== DEFAULT_STATE.view) params.set('view', state.view);
  if (state.category !== DEFAULT_STATE.category) params.set('category', state.category);
  if (state.project) params.set('project', state.project);
  return params.toString();
}

