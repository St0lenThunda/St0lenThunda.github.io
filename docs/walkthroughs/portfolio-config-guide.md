# Configuring Projects with `portfolio.config.json`

**Date**: 2026-12-24
**Status**: Completed ✅

## Summary
Documents how to configure project exclusions and per-project overrides in `portfolio.config.json` for the zero-config auto-ingestion pipeline.

## Changes
- Documented the `IngestConfig` and `ProjectOverride` configuration schema.
- Documented the step-by-step workflow to exclude folders, customize metadata, regenerate `src/data/generated/projects.json`, and publish updates.

## Implementation Details
`scripts/ingest.ts` loads `portfolio.config.json` via `loadConfig()` and passes it to `buildProjects()` in `src/engine/ingest.ts`.

### Schema
- `exclude` (`string[]`): Exact, case-sensitive folder names inside `PORTFOLIO_SOURCE_DIR` (default `..`) to skip during ingestion.
- `overrides` (`Record<string, ProjectOverride>`): Map keyed by exact folder name (`dirName`). Supported fields:
  - `title` (`string`): Custom display title.
  - `tagline` (`string`): Custom one-line description.
  - `category` (`string`): Custom category group (e.g., `"Web Applications"`, `"Audio & DSP"`, `"Games & Sports"`, `"Desktop & Tools"`, `"Learning"`, `"Mobile & AI"`).
  - `accentColor` (`string`): Hex color for the card glow and graph node (e.g., `"#06b6d4"`).
  - `featured` (`boolean`): `true` pins the project as featured; `false` prevents auto-featuring.
  - `hidden` (`boolean`): `true` hides the project from the generated output.

### Step-by-Step Workflow
1. Open `portfolio.config.json`.
2. Locate the exact folder name in `/Users/thunda/Desktop/Development` (case-sensitive).
3. Add unwanted folder names to `exclude` (or set `"hidden": true` in `overrides`).
4. Add or edit entries under `overrides` using any `ProjectOverride` fields.
5. Run `npm run ingest` to regenerate `src/data/generated/projects.json` and review the printed summary.
6. Run `npm run dev` to preview locally and `npm run build` to verify the production build.
7. Commit both `portfolio.config.json` and `src/data/generated/projects.json` so CI / GitHub Pages uses the updated snapshot.

## Files
- `portfolio.config.json` - User configuration for exclusions and per-project overrides.
- `scripts/ingest.ts` - Loads `portfolio.config.json` and writes the snapshot.
- `src/engine/ingest.ts` - Defines `IngestConfig` and `ProjectOverride` and applies them in `buildProjects()`.
- `src/data/generated/projects.json` - Generated project snapshot consumed by `src/data/projects.ts`.

## Verification
- Schema and fields verified against `IngestConfig` and `ProjectOverride` in `src/engine/ingest.ts` and `loadConfig()` in `scripts/ingest.ts`.
