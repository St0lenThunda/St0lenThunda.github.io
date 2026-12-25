# Auto-Ingestion Pipeline

**Date**: 2026-12-24
**Status**: Completed ✅

## Summary
The auto-ingestion pipeline discovers sibling project folders in the `Development` directory and generates `src/data/generated/projects.json`. This removes manual project registration from `src/data/projects.ts` while keeping GitHub Actions builds deterministic.

## Changes
- Disk and git scanner in `scripts/ingest.ts`
- Pure transformation and classification engine in `src/engine/ingest.ts`
- Optional per-folder overrides and exclusions in `portfolio.config.json`
- Single source of truth (SSOT) export in `src/data/projects.ts`
- Unit test suite in `src/engine/ingest.test.ts`

## Implementation Details
- **Two-Layer Split**: `scripts/ingest.ts` handles filesystem reads, `git` CLI calls, and writing `src/data/generated/projects.json`. `src/engine/ingest.ts` is pure and never touches disk, which allows fast Vitest unit testing.
- **Zero-Config Discovery**: `hasProjectSignal()` accepts any folder with `.git`, a language manifest (`package.json`, `Cargo.toml`, `Package.swift`, `pyproject.toml`, `requirements.txt`), `README`, `src`, Xcode files, or qualifying child folders.
- **Overrides & Exclusions**: `portfolio.config.json` supports `exclude` (folder names to skip) and `overrides` (`title`, `tagline`, `category`, `accentColor`, `featured`, `hidden`).
- **CI Safety Net**: On CI where `PORTFOLIO_SOURCE_DIR` has no sibling projects (`projects.length === 0`), `scripts/ingest.ts` keeps the committed `src/data/generated/projects.json` snapshot untouched. Setting `INGEST_SKIP=1` also skips scanning.
- **Sanitization**: `cleanMarkdown()` strips local `/Users/...` paths, `Absolute Path:` lines, and badge rows, and truncates Markdown at `14000` characters (`MAX_MARKDOWN`). `.env` files are never read.

## Files
- `scripts/ingest.ts` - Scans `PORTFOLIO_SOURCE_DIR` (default `..`) and writes `src/data/generated/projects.json`.
- `src/engine/ingest.ts` - Pure functions for tech detection, category inference, Markdown cleaning, and project ranking.
- `src/engine/ingest.test.ts` - Vitest unit tests for ingestion heuristics.
- `portfolio.config.json` - Optional exclusions and per-project overrides.
- `src/data/generated/projects.json` - Committed snapshot consumed by the app.
- `src/data/projects.ts` - Re-exports `PROJECTS` and `INGESTED_AT` from the generated snapshot.

## Verification
- Verified `src/engine/ingest.test.ts` (14 tests passed) and `src/engine/engine.test.ts` (17 tests passed) via `npm test`. (Note: `npm test` also scans `.agent/` and `.agents/` symlinks.)
- Executed automatically via `predev` and `prebuild` hooks in `package.json`.
