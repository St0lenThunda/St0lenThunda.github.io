/**
 * @file portfolioStore.ts
 * @description Single Source of Truth for shareable UI state (view, category, open project).
 * Pattern: a tiny observable store. Components call `setState` to change things and
 * `subscribe` to react, so they never talk to each other directly. State is mirrored to
 * the URL (deep links) and restored on back/forward navigation.
 */
import { PROJECTS } from '../data/projects';
import { DEFAULT_STATE, buildSearch, parseUrlState, type PortfolioState } from '../engine/urlState';

type Listener = (state: PortfolioState) => void;

const listeners = new Set<Listener>();
let state: PortfolioState = DEFAULT_STATE;
let initialised = false;

/** Allowed URL values come from the project registry (the SSOT for content). */
const VALID = {
  categories: Array.from(new Set(PROJECTS.map((p) => p.category))),
  projects: PROJECTS.map((p) => p.id),
};

function emit(): void {
  listeners.forEach((fn) => fn(state));
}

/** Lazily reads the URL once and starts listening for back/forward navigation. */
function init(): void {
  if (initialised || typeof window === 'undefined') return;
  initialised = true;
  state = parseUrlState(window.location.search, VALID);
  window.addEventListener('popstate', () => {
    state = parseUrlState(window.location.search, VALID);
    emit();
  });
}

/** @returns The current state. */
export function getState(): PortfolioState {
  init();
  return state;
}

/**
 * Merges a patch into the state and mirrors it to the URL.
 * @param patch - Fields to change.
 * @param mode - `push` adds a history entry (so Back undoes it); `replace` does not.
 */
export function setState(patch: Partial<PortfolioState>, mode: 'push' | 'replace' = 'replace'): void {
  init();
  state = { ...state, ...patch };
  const search = buildSearch(state);
  const url = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
  if (mode === 'push') window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);
  emit();
}

/**
 * Registers a listener and immediately calls it with the current state.
 * @returns An unsubscribe function.
 */
export function subscribe(fn: Listener): () => void {
  init();
  listeners.add(fn);
  fn(state);
  return () => {
    listeners.delete(fn);
  };
}

