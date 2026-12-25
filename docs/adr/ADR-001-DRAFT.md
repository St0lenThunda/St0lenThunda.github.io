# ADR-001: Zero-Config Auto-Ingestion with Committed JSON Snapshot

**Status**: Draft  
**Date**: 2026-12-24  

## Context
The portfolio showcases software projects stored as sibling folders inside the local `Development` directory. Maintaining project metadata manually in `src/data/projects.ts` creates drift whenever a project is added, renamed, or updated. At the same time, production builds run on GitHub Actions where local sibling folders do not exist.

## Decision
Use a two-stage ingestion pipeline (`scripts/ingest.ts` + `src/engine/ingest.ts`) that scans sibling folders locally during `predev`/`prebuild` and writes a committed snapshot to `src/data/generated/projects.json`, with optional overrides in `portfolio.config.json`.

## Rationale
- New projects appear automatically without editing code.
- Separating disk I/O (`scripts/ingest.ts`) from pure heuristics (`src/engine/ingest.ts`) makes all parsing, classification, and sanitization logic unit-testable with Vitest.
- Committing `src/data/generated/projects.json` and guarding against empty scans (`projects.length === 0`) keeps GitHub Pages builds deterministic without external API tokens.

## Alternatives Considered
1. **Manual registry in `src/data/projects.ts`**: Simple and zero build-time scanning, but drifts out of sync as projects evolve. Rejected due to maintenance overhead.
2. **GitHub API fetch at build time**: Works on CI without a committed JSON snapshot, but requires API tokens, rate-limit handling, and misses local-only projects. Rejected due to complexity and missing local repos.

## Consequences
- **Positive**: Zero-config project discovery; fast deterministic CI builds; full unit test coverage of ingestion heuristics.
- **Negative**: Local changes in sibling projects only reach production after running `npm run ingest` (or `dev`/`build`) locally and committing `src/data/generated/projects.json`.

## Impact
- `scripts/ingest.ts`
- `src/engine/ingest.ts`
- `portfolio.config.json`
- `src/data/generated/projects.json`
- `src/data/projects.ts`
- `package.json` (`ingest`, `predev`, `prebuild` scripts)
