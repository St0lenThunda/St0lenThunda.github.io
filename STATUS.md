# Project Status: Stolen Thunda Portfolio

**Genesis Date:** 2026-11-03  
**Current Phase:** Phase 3 — Automated Dynamic Ingestion & Live Knowledge Graph  
**Brand Mandate:** ⚡ **ASTP - Another Stolen Thunda Product**  
**Target URL:** [https://st0lenthunda.github.io/portfolio/](https://st0lenthunda.github.io/portfolio/)  
**GitHub Repository:** [St0lenThunda/portfolio](https://github.com/St0lenThunda/portfolio)

---

## 🎯 Active Capabilities & Ingestion Engine (Phase 3)
- [x] **Zero-Config Dynamic Auto-Ingestion (`scripts/ingest.ts` & `src/engine/ingest.ts`)**:
  - Automatically scans `/Users/thunda/Desktop/Development` for any existing or new project folders.
  - Detects `package.json`, `README.md`, `STATUS.md`, `CHANGELOG.md`, `.git` logs and commits.
  - Automatically extracts:
    - Title & cleaned taglines (skipping status/pinned boilerplates).
    - Version & activity states (Active, Maintained, Scaffold).
    - Highlights (parsed from bold bullet lists and markdown headings).
    - Technologies (Vue 3, React, Astro, Swift, CoreML, Tauri, Dexie.js, etc.).
    - Domain categories (Web Applications, Audio & DSP, Games & Sports, Learning, Desktop & Tools, Mobile & AI).
    - Remote GitHub URLs and GitHub Pages live deployments.
    - Sub-project hierarchies for multi-app lab collections (e.g. `IOS Training` with 49 instruments, `Quasar` with 4 utilities).
- [x] **Dynamic Knowledge Graph Derivation (`src/engine/graphBuilder.ts`)**:
  - Automatically constructs the Obsidian force-directed graph dataset directly from ingested projects.
  - Projects become primary nodes; modules and highlights become doc nodes; shared tech dependencies become central tag hubs; single-use tools become orbiting satellites.
  - All links are strictly validated against active nodes.
- [x] **Pre-Build Lifecycle Hooks (`package.json`)**:
  - `predev` and `prebuild` hooks run `node scripts/ingest.ts` automatically so every new folder added to Development is instantly reflected upon running `npm run dev` or `npm run build`.
  - Committed snapshot (`src/data/generated/projects.json`) ensures GitHub Pages CI/CD builds successfully in remote cloud environments.
- [x] **Flexible Local Configuration (`portfolio.config.json`)**:
  - Support for custom exclusions (`exclude: [...]`) and per-project visual overrides (`accentColor`, `category`, `title`, `featured`, `hidden`).
- [x] **100% Test Coverage for Ingestion & Physics**:
  - 31 unit tests (`npm test`) validating markdown stripping, tagline detection, highlight extraction, category inference, physics steps, and graph link integrity.
