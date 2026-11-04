/**
 * @file projects.ts
 * @description Comprehensive registry and documentation ingestion for all projects
 * developed under the Stolen Thunda (ASTP) banner.
 *
 * This serves as the Single Source of Truth (SSOT) for the Portfolio Bento Grid,
 * providing structured metadata, live deployment links, technical architectures,
 * and complete ingested documentation for deep-dive dossier inspection.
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

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  category: 'Web Applications' | 'Audio & DSP' | 'Desktop & Tools' | 'Mobile & AI' | 'Physics & Sports';
  badge: string;
  featured: boolean;
  status: string;
  version: string;
  accentColor: string;
  glowColor: string;
  techStack: string[];
  metrics: ProjectMetric[];
  highlights: ProjectHighlight[];
  links: ProjectLinks;
  readmeMarkdown: string;
}

/**
 * Registry of all Stolen Thunda projects ingested from /Users/thunda/Desktop/Development.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: 'fahcues',
    title: 'FahCues',
    tagline: 'Custom Billiard Cues by Travis Kloss',
    category: 'Web Applications',
    badge: 'Handcrafted Weapons with Comic Attitude',
    featured: true,
    status: 'Production v0.3.0',
    version: 'v0.3.0',
    accentColor: '#ff0055',
    glowColor: 'rgba(255, 0, 85, 0.35)',
    techStack: ['Vite', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'Pinia', 'GitHub Actions'],
    metrics: [
      { label: 'Release Phase', value: 'v0.3.0 Live' },
      { label: 'Hosting', value: 'GitHub Pages' },
      { label: 'Engine', value: '3-Tier Architecture' },
    ],
    highlights: [
      {
        title: '3-Tier Operating Engine',
        description: 'Decoupled presentation, cue customization rules, and order processing workflows.',
      },
      {
        title: 'Comic-Book Attitude Aesthetics',
        description: 'High-contrast neon styling, custom cue builder visualizations, and tactile micro-interactions.',
      },
      {
        title: 'Automated CI/CD Pipeline',
        description: 'Automated GitHub Actions workflow compiling and deploying static assets to GitHub Pages.',
      },
    ],
    links: {
      live: 'https://st0lenthunda.github.io/FahCues/',
      github: 'https://github.com/St0lenThunda/FahCues',
    },
    readmeMarkdown: `
# FahCues — Custom Billiard Cues by Travis Kloss 🎱⚡

> **"Handcrafted Weapons of Precision with Comic Book Attitude."**

### 🌐 Overview
FahCues is a modern web application and bespoke e-commerce instrument built to showcase, customize, and configure handcrafted billiard cues. Each cue is treated as both an artisan weapon and a canvas for pop-art irreverence.

### ⚡ Architectural Highlights
- **3-Tier Operating Engine**: Separates visual customization, inventory cataloging, and client configuration state.
- **Pure Domain Engine**: Cue weight distribution calculations, joint pin tolerance checks, and balance point calculations run in side-effect-free TypeScript modules.
- **ASTP Provenance**: Fully compliant with the ASTP global brand and UX guidelines, utilizing high-contrast pill badges and dark-mode glassmorphic cards.

### 🛠️ Tech Stack & Tooling
- **Frontend**: Vue 3 + TypeScript + Vite
- **Styling**: Tailwind CSS + Glassmorphism Tokens
- **CI/CD**: GitHub Actions deployment to \`st0lenthunda.github.io/FahCues/\`
    `.trim(),
  },
  {
    id: 'tablerun',
    title: 'TableRun',
    tagline: 'Offline-First Tournament & Venue Table Manager',
    category: 'Web Applications',
    badge: 'Zero-Login, Instant Bar TV Signage',
    featured: true,
    status: 'Phase 10 v0.14.0',
    version: 'v0.14.0',
    accentColor: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.35)',
    techStack: ['Vue 3', 'TypeScript', 'Dexie.js', 'Tailwind CSS', 'Pinia', 'Vitest'],
    metrics: [
      { label: 'Offline SSOT', value: 'IndexedDB Dexie' },
      { label: 'Current Phase', value: 'Phase 10' },
      { label: 'Test Suite', value: '100% Vitest Pass' },
    ],
    highlights: [
      {
        title: 'Zero-Signal Basement Resilience',
        description: 'Pool halls and dive bars with dead-zone Wi-Fi never drop state thanks to local-first client storage.',
      },
      {
        title: 'Bar TV Table Signage',
        description: 'Instant full-screen venue displays showing table allocations ("Table 3: Dave vs. Sarah") and on-deck queues.',
      },
      {
        title: '5-Mode Interactive Sandbox',
        description: 'Rapid bracket testing with Single Elimination, Double Elimination, Round Robin, and Swiss tourneys.',
      },
    ],
    links: {
      github: 'https://github.com/St0lenThunda/TableRun',
    },
    readmeMarkdown: `
# TableRun 🎱 — Offline-First Tournament Manager

> **"Tournament Management Built for Real-World Dead Zones."**

### ⚡ The Problem TableRun Solves
Cloud-based tournament tools break down in real-world venues:
1. **Basement Dead Zones**: Wi-Fi drops cause lost scorecards and locked screens.
2. **Player Friction**: Players drinking at tables shouldn't need logins, passwords, or app downloads.
3. **Venue Hardware**: Venues need physical table allocations visible on large TVs alongside bar promotions.

### 🏗️ Engineering Physics
- **Local-First SSOT**: Primary database is Dexie.js (IndexedDB) with defensive synchronization.
- **Pure Engine Bracket Calculators**: Match progression, seed calculations, and bye assignments run in sub-second tested TypeScript engines.
- **Venue Entitlement Gate**: Progressive disclosure model allowing free ad-hoc brackets while providing venue management tier gates.
    `.trim(),
  },
  {
    id: 'knightfall',
    title: 'Knightfall',
    tagline: 'Deep Chess Analytics & Skill Cathedral',
    category: 'Web Applications',
    badge: 'Weakness DNA & AI Coaching Engine',
    featured: true,
    status: 'Stable v0.46.0',
    version: 'v0.46.0',
    accentColor: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.35)',
    techStack: ['Vue 3', 'Stockfish Worker', 'TypeScript', 'Pinia', 'Tailwind CSS', 'Playwright'],
    metrics: [
      { label: 'Test Suites', value: '119 / 119 Passed' },
      { label: 'Engine', value: 'WebWorker Stockfish' },
      { label: 'Interface', value: 'Mobile BottomSheet' },
    ],
    highlights: [
      {
        title: 'Cathedral of Analysis',
        description: 'Thematic, atmospheric chess analysis environment with real-time evaluation graphs and threat heatmaps.',
      },
      {
        title: 'Living Weakness DNA Model',
        description: 'Identifies chronic positional mistakes, tactical blind spots, and endgame leakages automatically.',
      },
      {
        title: 'Tactile BottomSheet Drawer',
        description: 'Gesture-driven 3-snap-point bottom drawer with glassmorphism styling for mobile and desktop parity.',
      },
    ],
    links: {
      github: 'https://github.com/St0lenThunda/Knightfall',
    },
    readmeMarkdown: `
# ♞ Knightfall — The Cathedral of Analysis

> **"Chess Training Directed by Your Actual Weakness DNA."**

### 🏰 Overview
Knightfall is a high-performance chess instrument focused on deep analytical skill development. It combines local Stockfish WebWorkers, AI coach evaluations, adaptive puzzle curves, and persistent player weakness modeling.

### 🔍 Architectural Structure
- **WebWorker Stockfish**: Zero main-thread lag during multi-depth position evaluations.
- **Weakness DNA**: Maps games into specific tactical motifs (pins, forks, back-rank vulnerabilities, pawn structures).
- **Glassmorphic BottomSheet**: Seamless transition between desktop widescreen panels and tactile mobile bottom drawers.
    `.trim(),
  },
  {
    id: 'lattice',
    title: 'Lattice',
    tagline: 'System-First Billiard Diamond Instrument',
    category: 'Physics & Sports',
    badge: 'Geometric Precision & Diamond Systems',
    featured: false,
    status: 'Stable v0.3.0',
    version: 'v0.3.0',
    accentColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.35)',
    techStack: ['Vue 3', 'Canvas API', 'TypeScript', 'Pinia', 'Dexie.js', 'Vite'],
    metrics: [
      { label: 'Geometry Engine', value: 'Vector Rail Math' },
      { label: 'Drill Tracking', value: 'Local IndexedDB' },
      { label: 'Precision', value: 'Sub-Pixel Raycast' },
    ],
    highlights: [
      {
        title: 'Diamond System Visualization',
        description: 'Interactive mathematical overlay rendering 2-cushion, 3-cushion, and corner-5 kick formulas in real time.',
      },
      {
        title: 'Raycast Trajectory Calculator',
        description: 'Dynamic canvas raycasting calculating reflection angles with cue ball deflection and spin compensation.',
      },
      {
        title: 'Tactile Stroke & Tempo Drills',
        description: 'Step-by-step diamond drills with instant visual scorecards and persistent progress tracking.',
      },
    ],
    links: {
      github: 'https://github.com/St0lenThunda/Lattice',
    },
    readmeMarkdown: `
# Lattice 🎱 — The Diamond System Instrument

> **"See the table like a system, not a guess."**

### 📐 Overview
Lattice provides pool players and instructors with an interactive geometric instrument to master table diamond systems. Instead of memorizing static numbers, players visualize continuous reflection trajectories, speed adjustments, and rail friction variables.

### 🧪 Core Capabilities
- **Corner 5 & Plus Systems**: Instant visual calculation of 3-rail kicks and carom trajectories.
- **Sub-Pixel Raycasting**: Real-time canvas physics rendering ball paths, cue angles, and rail contact coordinates.
- **Offline Drill Ledger**: Log practice sessions locally with Dexie.js for instant analytics without internet access.
    `.trim(),
  },
  {
    id: 'spectral-suite',
    title: 'Spectral Suite',
    tagline: 'Harmonic Audio Exploration & Chord Intelligence',
    category: 'Audio & DSP',
    badge: 'AudioWorklet DSP & Session View',
    featured: true,
    status: 'Active Refactor',
    version: 'v0.9.2',
    accentColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.35)',
    techStack: ['Web Audio API', 'AudioWorklet', 'TypeScript', 'Vite', 'Vitest', 'Playwright'],
    metrics: [
      { label: 'Audio Engine', value: 'Custom Worklet' },
      { label: 'Harmonic Tools', value: '4 Modules' },
      { label: 'Latency', value: '<5ms Buffer' },
    ],
    highlights: [
      {
        title: 'Unified Session View',
        description: 'Replaced disparate screens with a centralized Session View integrating ChordCapture, Forge, and Sleuth.',
      },
      {
        title: 'Contextual Smart Drawers',
        description: 'Responsive drawers that slide out for voicing modifications without losing harmonic context.',
      },
      {
        title: 'Real-Time Transient DSP',
        description: 'Root-Mean-Square (RMS) and frequency domain onset detection running inside an AudioWorklet thread.',
      },
    ],
    links: {
      github: 'https://github.com/St0lenThunda/spectral-suite',
    },
    readmeMarkdown: `
# Spectral Suite 🎵 — Audio & Harmonic Intelligence

> **"Transforming Sonic Frequencies into Harmonic Understanding."**

### 🎹 The Architecture
- **ChordCapture Module**: Real-time microphone listening and MIDI stream chord decomposition.
- **Chord Forge**: Micro-tonal and extended voicing editor with fretboard and keyboard visualizers.
- **Scale Sleuth**: Modal and harmonic parent scale detection with pitch-class set theory algorithms.
- **Smart Context Drawers**: Zero-page-switch design keeping musicians inside the creative flow.
    `.trim(),
  },
  {
    id: 'rocksmith-forge',
    title: 'Rocksmith Forge',
    tagline: 'Unified Desktop Companion & CDLC Manager',
    category: 'Desktop & Tools',
    badge: 'Save Decryption & CDLC Patcher',
    featured: false,
    status: 'Production v1.5.0',
    version: 'v1.5.0',
    accentColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.35)',
    techStack: ['Tauri', 'React', 'TypeScript', 'Node.js', 'Express Proxy', 'Steam Save Decryption'],
    metrics: [
      { label: 'Platforms', value: 'macOS & Windows' },
      { label: 'Save Decryptor', value: 'Steam *_prfldb' },
      { label: 'Scanner', value: 'Recursive DLC' },
    ],
    highlights: [
      {
        title: 'Steam Profile Database Decryption',
        description: 'Extracts real-time accuracy percentages, mastery scores, and play counts from encrypted game save files.',
      },
      {
        title: 'One-Click CDLC Enabler',
        description: 'Seamlessly manages native binary patches (RSBypass on macOS, D3DX9_42.dll on Windows).',
      },
      {
        title: 'Recursive Library Cataloger',
        description: 'Fast filesystem scanner organizing thousands of songs with tag caching and visual directory pickers.',
      },
    ],
    links: {
      github: 'https://github.com/St0lenThunda/rocksmith-forge',
    },
    readmeMarkdown: `
# Rocksmith Forge 🎸 — Unified CDLC Management Suite

> **"A Zero-CLI Desktop Companion for Rocksmith 2014 Remastered."**

### ⚡ Key Capabilities
- **Automated CDLC Patcher**: Checks game installation integrity and toggles custom song compatibility patches without terminal commands.
- **Save File Decryption**: On-demand decryption of Steam \`*_prfldb\` files to merge live mastery and accuracy scores directly into song rows.
- **Ignition Proxy**: Seamless stream-decompression proxy allowing in-app search and discovery of custom guitar tracks.
    `.trim(),
  },
  {
    id: 'omnilearn',
    title: 'OmniLearn',
    tagline: 'Subject-Agnostic Cognitive Mastery System',
    category: 'Web Applications',
    badge: 'Plug-and-Play Learning Adapters',
    featured: false,
    status: 'Genesis v0.1.0',
    version: 'v0.1.0',
    accentColor: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.35)',
    techStack: ['Vue 3', 'TypeScript', 'Pinia', 'Glassmorphism Tokens', 'RAG Ingestion'],
    metrics: [
      { label: 'Architecture', value: 'Modular Adapters' },
      { label: 'State Model', value: 'Pinia SSOT' },
      { label: 'Target Domains', value: 'Languages, Chess, Rust' },
    ],
    highlights: [
      {
        title: 'Modular Learning Adapters',
        description: 'Pluggable domain modules allowing any complex topic to map into interactive visual flashcards and trees.',
      },
      {
        title: 'RAG-Ready Document Ingestion',
        description: 'Ingests text, textbooks, and documentation into vectorized knowledge representations.',
      },
      {
        title: 'Spectral Aesthetic System',
        description: 'High-contrast glassmorphic panels engineered to reduce cognitive fatigue during prolonged study sessions.',
      },
    ],
    links: {
      github: 'https://github.com/St0lenThunda/OmniLearn',
    },
    readmeMarkdown: `
# OmniLearn 🧠 — Subject-Agnostic Learning System

> **"Master Any Complex Subject Through Intelligent Ingestion and Modular Visuals."**

### 🚀 Vision
Built on the **Spectral Suite Architecture**, OmniLearn treats education as an interactive workspace. Whether learning conversational Spanish, chess endgames, or Rust memory models, specialized adapters handle domain visualization while sharing a unified cognitive repetition engine.
    `.trim(),
  },
  {
    id: 'diamondmind',
    title: 'DiamondMind',
    tagline: 'Billiard Geometry & Rail Math Simulator',
    category: 'Physics & Sports',
    badge: 'Pure Vector Rail Calculations',
    featured: false,
    status: 'Genesis Core',
    version: 'v0.1.0',
    accentColor: '#14b8a6',
    glowColor: 'rgba(20, 184, 166, 0.35)',
    techStack: ['TypeScript', 'Vue 3', 'Vite', 'HTML5 Canvas'],
    metrics: [
      { label: 'Physics Model', value: 'Pure Vector 2D' },
      { label: 'Calculators', value: '2-Rail & 3-Rail' },
      { label: 'Output', value: 'Realtime Coordinates' },
    ],
    highlights: [
      {
        title: 'Coordinate Mapping Engine',
        description: 'Translates pool table diamond markers into precise numerical vector coordinates for automated kick paths.',
      },
      {
        title: 'Cue Deflection Heuristics',
        description: 'Computes squirt and swerve deviations based on tip offset and cue speed parameters.',
      },
      {
        title: 'Zero Component Math',
        description: 'All physics and vector reflections are strictly segregated into pure, testable TypeScript modules.',
      },
    ],
    links: {},
    readmeMarkdown: `
# DiamondMind 💎 — Rail Geometry & Trajectory Simulator

### 🔬 Overview
DiamondMind is an experimental physics and mathematics engine designed to model the exact physical behavior of billiard balls rebounding across table cushions, factoring in diamond numbers, English, and entry velocities.
    `.trim(),
  },
  {
    id: 'quasar-suite',
    title: 'Quasar Utility Suite',
    tagline: 'High-Performance Cross-Platform Applications',
    category: 'Desktop & Tools',
    badge: 'Lister & Cross-Platform Utilities',
    featured: false,
    status: 'Deployed Suite',
    version: 'v2.1.0',
    accentColor: '#8b5cf6',
    glowColor: 'rgba(139, 92, 246, 0.35)',
    techStack: ['Quasar Framework', 'Vue', 'Node.js', 'Cordova / Capacitor', 'LocalStorage'],
    metrics: [
      { label: 'Sub-Projects', value: '4 Applications' },
      { label: 'Lister App', value: 'High-Speed Tasking' },
      { label: 'Compatibility', value: 'Web / Mobile / Electron' },
    ],
    highlights: [
      {
        title: 'Lister & Todo Orchestration',
        description: 'High-speed keyboard-driven hierarchical list managers built for instantaneous organization.',
      },
      {
        title: 'Cross-Platform Framework',
        description: 'Single codebase outputting responsive desktop, mobile, and web targets.',
      },
      {
        title: 'Offline Sync Engines',
        description: 'Resilient local storage drivers with zero cloud dependency requirements.',
      },
    ],
    links: {},
    readmeMarkdown: `
# Quasar Utility Suite ⚡

### 🛠️ Sub-Projects Ingested
- **Lister**: Minimalist, tactile hierarchy list manager.
- **awesome-todo**: Fast, touch-friendly task tracker.
- **Quasar_PP8**: Core cross-platform utility prototype.
- **StolenThunda.github.io (Legacy)**: Foundational portfolio precursor.
    `.trim(),
  },
  {
    id: 'ios-training-suite',
    title: 'iOS & Swift Creative Engineering Lab',
    tagline: 'CoreML, Computer Vision & ARKit Native Instruments',
    category: 'Mobile & AI',
    badge: '20+ Native Apple Applications',
    featured: true,
    status: 'Laboratory Suite',
    version: 'Swift 5 / iOS 13+',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.35)',
    techStack: ['Swift', 'ARKit', 'CoreML', 'Vision', 'SceneKit', 'UIKit / SwiftUI'],
    metrics: [
      { label: 'Instruments', value: '20+ Native Apps' },
      { label: 'ML Models', value: 'On-Device CreateML' },
      { label: 'AR Engines', value: 'ARKit 3D Physics' },
    ],
    highlights: [
      {
        title: 'Spatial Augmented Reality (ARKit)',
        description: 'ARDicee & AR Ruler: 3D plane detection, real-world measurement raycasting, and physical collision meshes.',
      },
      {
        title: 'On-Device Neural Networks (CoreML)',
        description: 'PetClassifier & ImageClassifier: Offline Vision inference identifying objects with zero server latency.',
      },
      {
        title: 'NLP Sentiment Analytics',
        description: 'Twittermenti: Real-time sentiment scoring using CoreML natural language models.',
      },
    ],
    links: {},
    readmeMarkdown: `
# iOS & Swift Creative Engineering Suite 📱⚡

### 🍎 Native Apple Instruments Ingested
- **ARDicee & AR Ruler**: Spatial computing with ARKit, real-world feature point detection, SceneKit physics engines.
- **PetClassifier & FlowerClassifier**: CoreML machine learning models trained via CreateML for real-time visual classification.
- **Twittermenti**: On-device Natural Language Processing analyzing sentiment distributions.
- **Clima**: Live weather radar utilizing CoreLocation and REST networking.
- **FlashChat**: Real-time cloud messaging with Firebase Auth and Firestore.
- **BMI Calculator & Destini**: Interactive state machines with custom UI styling.
    `.trim(),
  },
];

