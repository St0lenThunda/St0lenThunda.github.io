/**
 * @file graphData.ts
 * @description Force-directed knowledge graph data structure inspired by Obsidian.md.
 * Models projects, documentation artifacts, architectural modules, and cross-cutting tags
 * into interconnected nodes and elastic links.
 */

export interface GraphNode {
  id: string;
  label: string;
  group: 'web' | 'audio' | 'ai' | 'physics' | 'desktop' | 'mobile' | 'tag' | 'satellite';
  color: string;
  size: number;
  projectId?: string;
  category?: string;
  docPath?: string;
  description: string;
  type: 'project' | 'doc' | 'tag' | 'satellite';
  isFlagship?: boolean;
}

export interface GraphLink {
  source: string;
  target: string;
  strength?: number;
}

export interface GraphDataset {
  nodes: GraphNode[];
  links: GraphLink[];
}

export const GRAPH_DATA: GraphDataset = {
  nodes: [
    // --- FLAGSHIP PROJECT ROOT NODES ---
    {
      id: 'fahcues',
      label: 'FahCues',
      group: 'web',
      color: '#f43f5e', // Vibrant coral/red like "Byzantine" in Obsidian
      size: 14,
      projectId: 'fahcues',
      category: 'Web Applications',
      docPath: 'FahCues/README.md',
      description: 'Handcrafted billiard cues by Travis Kloss with comic book attitude.',
      type: 'project',
      isFlagship: true,
    },
    {
      id: 'tablerun',
      label: 'TableRun',
      group: 'web',
      color: '#06b6d4', // Vibrant Cyan
      size: 14,
      projectId: 'tablerun',
      category: 'Web Applications',
      docPath: 'TableRun/README.md',
      description: 'Offline-first tournament & venue table manager with Bar TV signage.',
      type: 'project',
      isFlagship: true,
    },
    {
      id: 'knightfall',
      label: 'Knightfall',
      group: 'ai',
      color: '#a855f7', // Mystic Purple
      size: 14,
      projectId: 'knightfall',
      category: 'Web Applications',
      docPath: 'Knightfall/README.md',
      description: 'Chess Cathedral of Analysis, Weakness DNA & Stockfish engine.',
      type: 'project',
      isFlagship: true,
    },
    {
      id: 'spectral-suite',
      label: 'Spectral Suite',
      group: 'audio',
      color: '#ec4899', // Hot Pink
      size: 13,
      projectId: 'spectral-suite',
      category: 'Audio & DSP',
      docPath: 'spectral-suite/README.md',
      description: 'Harmonic audio exploration suite, ChordCapture & AudioWorklet DSP.',
      type: 'project',
      isFlagship: true,
    },
    {
      id: 'lattice',
      label: 'Lattice',
      group: 'physics',
      color: '#10b981', // Emerald Green
      size: 12,
      projectId: 'lattice',
      category: 'Physics & Sports',
      docPath: 'Lattice/README.md',
      description: 'System-first pool training instrument for diamond system mastery.',
      type: 'project',
      isFlagship: false,
    },
    {
      id: 'rocksmith-forge',
      label: 'Rocksmith Forge',
      group: 'desktop',
      color: '#f59e0b', // Amber / Gold like "Coins" in Obsidian
      size: 13,
      projectId: 'rocksmith-forge',
      category: 'Desktop & Tools',
      docPath: 'rocksmith-forge/README.md',
      description: 'Unified CDLC manager with Steam profile save decryption.',
      type: 'project',
      isFlagship: false,
    },
    {
      id: 'omnilearn',
      label: 'OmniLearn',
      group: 'ai',
      color: '#3b82f6', // Cobalt Blue
      size: 11,
      projectId: 'omnilearn',
      category: 'Web Applications',
      docPath: 'OmniLearn/README.md',
      description: 'Cognitive self-teaching workspace with modular domain adapters.',
      type: 'project',
      isFlagship: false,
    },
    {
      id: 'diamondmind',
      label: 'DiamondMind',
      group: 'physics',
      color: '#14b8a6', // Teal
      size: 10,
      projectId: 'diamondmind',
      category: 'Physics & Sports',
      docPath: 'DiamondMind/README.md',
      description: 'Billiard cushion reflection physics and vector diamond calculations.',
      type: 'project',
      isFlagship: false,
    },
    {
      id: 'quasar-suite',
      label: 'Quasar Suite',
      group: 'desktop',
      color: '#8b5cf6', // Violet
      size: 11,
      projectId: 'quasar-suite',
      category: 'Desktop & Tools',
      docPath: 'Quasar/README.md',
      description: 'High-speed keyboard-driven hierarchical task engines.',
      type: 'project',
      isFlagship: false,
    },
    {
      id: 'ios-training-suite',
      label: 'iOS Lab',
      group: 'mobile',
      color: '#38bdf8', // Sky Blue
      size: 13,
      projectId: 'ios-training-suite',
      category: 'Mobile & AI',
      docPath: 'IOS Training/README.md',
      description: '20+ Native Apple instruments: ARKit 3D physics & CoreML Vision.',
      type: 'project',
      isFlagship: true,
    },

    // --- ARCHITECTURAL SUB-DOCS & MODULE NODES ---
    // FahCues sub-nodes
    { id: 'fc-3tier', label: '3-Tier Engine', group: 'web', color: '#fda4af', size: 7, projectId: 'fahcues', type: 'doc', description: 'Decoupled presentation and cue physics rules.' },
    { id: 'fc-ghpages', label: 'GitHub Pages CI/CD', group: 'web', color: '#fda4af', size: 6, projectId: 'fahcues', type: 'doc', description: 'Automated GitHub Actions deploy pipeline.' },
    { id: 'fc-popart', label: 'Comic Visuals', group: 'web', color: '#fda4af', size: 6, projectId: 'fahcues', type: 'doc', description: 'High contrast pop-art comic aesthetic.' },

    // TableRun sub-nodes
    { id: 'tr-offline', label: 'Offline SSOT', group: 'web', color: '#67e8f9', size: 8, projectId: 'tablerun', type: 'doc', description: 'Dexie.js IndexedDB local-first persistence.' },
    { id: 'tr-tv', label: 'Bar TV Signage', group: 'web', color: '#67e8f9', size: 7, projectId: 'tablerun', type: 'doc', description: 'Dynamic table allocation and on-deck display.' },
    { id: 'tr-sandbox', label: '5-Mode Sandbox', group: 'web', color: '#67e8f9', size: 7, projectId: 'tablerun', type: 'doc', description: 'Bracket simulations with double elimination and round robin.' },

    // Knightfall sub-nodes
    { id: 'kf-stockfish', label: 'Stockfish Worker', group: 'ai', color: '#d8b4fe', size: 8, projectId: 'knightfall', type: 'doc', description: 'WebWorker chess evaluation engine.' },
    { id: 'kf-dna', label: 'Weakness DNA', group: 'ai', color: '#d8b4fe', size: 8, projectId: 'knightfall', type: 'doc', description: 'Tactical blindness pattern matching heuristics.' },
    { id: 'kf-drawer', label: 'BottomSheet UX', group: 'ai', color: '#d8b4fe', size: 6, projectId: 'knightfall', type: 'doc', description: '3-snap tactile drawer with glassmorphism.' },

    // Spectral Suite sub-nodes
    { id: 'ss-worklet', label: 'AudioWorklet DSP', group: 'audio', color: '#f472b6', size: 8, projectId: 'spectral-suite', type: 'doc', description: 'Sub-5ms low latency audio thread processor.' },
    { id: 'ss-chord', label: 'ChordCapture', group: 'audio', color: '#f472b6', size: 7, projectId: 'spectral-suite', type: 'doc', description: 'Real-time microphone harmonic chord parsing.' },
    { id: 'ss-session', label: 'Session View', group: 'audio', color: '#f472b6', size: 7, projectId: 'spectral-suite', type: 'doc', description: 'Contextual harmonic drawer workspace.' },

    // Lattice sub-nodes
    { id: 'lat-diamond', label: 'Corner-5 Math', group: 'physics', color: '#6ee7b7', size: 7, projectId: 'lattice', type: 'doc', description: 'Diamond system 3-rail geometric calculations.' },
    { id: 'lat-raycast', label: 'Sub-Pixel Raycast', group: 'physics', color: '#6ee7b7', size: 6, projectId: 'lattice', type: 'doc', description: 'Canvas vector reflection physics.' },

    // Rocksmith Forge sub-nodes
    { id: 'rf-decrypt', label: 'Save Decryptor', group: 'desktop', color: '#fcd34d', size: 8, projectId: 'rocksmith-forge', type: 'doc', description: 'Steam userdata profile decryption.' },
    { id: 'rf-patcher', label: 'CDLC Patcher', group: 'desktop', color: '#fcd34d', size: 7, projectId: 'rocksmith-forge', type: 'doc', description: 'Binary modding hook (RSBypass / D3DX9).' },

    // iOS Lab sub-nodes
    { id: 'ios-arkit', label: 'ARKit 3D Physics', group: 'mobile', color: '#7dd3fc', size: 8, projectId: 'ios-training-suite', type: 'doc', description: 'Plane detection and spatial measurement raycasting.' },
    { id: 'ios-coreml', label: 'CoreML Vision', group: 'mobile', color: '#7dd3fc', size: 8, projectId: 'ios-training-suite', type: 'doc', description: 'On-device neural network image classification.' },
    { id: 'ios-nlp', label: 'NLP Sentiment', group: 'mobile', color: '#7dd3fc', size: 6, projectId: 'ios-training-suite', type: 'doc', description: 'Twittermenti natural language sentiment analysis.' },

    // --- CROSS-CUTTING TAG NODES (Connects multiple projects) ---
    { id: 'tag-astp', label: '#astp-provenance', group: 'tag', color: '#06b6d4', size: 8, type: 'tag', description: 'Global ASTP signature standard.' },
    { id: 'tag-localfirst', label: '#local-first', group: 'tag', color: '#10b981', size: 7, type: 'tag', description: 'Zero cloud dependency, resilient client persistence.' },
    { id: 'tag-vue3', label: '#vue3-pinia', group: 'tag', color: '#38bdf8', size: 7, type: 'tag', description: 'Modular Vue 3 architecture with Pinia SSOT.' },
    { id: 'tag-typescript', label: '#typescript-strict', group: 'tag', color: '#3178c6', size: 7, type: 'tag', description: 'Strict typed contracts and zero-any safety.' },
    { id: 'tag-glassmorphism', label: '#glassmorphism', group: 'tag', color: '#a855f7', size: 6, type: 'tag', description: 'Translucent panels and radiant gradient borders.' },
    { id: 'tag-physics', label: '#vector-physics', group: 'tag', color: '#f59e0b', size: 6, type: 'tag', description: 'Side-effect-free pure mathematical modeling.' },

    // --- OUTER CONSTELLATION RING NODES (Just like the Obsidian screenshot!) ---
    { id: 'sat-1', label: 'Dexie.js', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'IndexedDB wrapper for reactive browser databases.' },
    { id: 'sat-2', label: 'Stockfish.wasm', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'WebAssembly chess engine compilation.' },
    { id: 'sat-3', label: 'AudioContext', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Web Audio API real-time graph driver.' },
    { id: 'sat-4', label: 'Tauri Framework', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Lightweight desktop application runtime.' },
    { id: 'sat-5', label: 'SceneKit', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Apple 3D scene rendering framework.' },
    { id: 'sat-6', label: 'CreateML', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Apple machine learning training pipeline.' },
    { id: 'sat-7', label: 'Vitest Loop', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Sub-second fast unit test runner.' },
    { id: 'sat-8', label: 'GitHub Actions', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Continuous integration and static deployment.' },
    { id: 'sat-9', label: 'Tailwind v4', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Modern CSS utility compiler with variables.' },
    { id: 'sat-10', label: 'Obsidian Vault', group: 'satellite', color: '#94a3b8', size: 4, type: 'satellite', description: 'Standardized 13-folder Markdown knowledge base.' },
  ],
  links: [
    // Project -> Sub-doc links
    { source: 'fahcues', target: 'fc-3tier', strength: 1 },
    { source: 'fahcues', target: 'fc-ghpages', strength: 1 },
    { source: 'fahcues', target: 'fc-popart', strength: 1 },

    { source: 'tablerun', target: 'tr-offline', strength: 1 },
    { source: 'tablerun', target: 'tr-tv', strength: 1 },
    { source: 'tablerun', target: 'tr-sandbox', strength: 1 },

    { source: 'knightfall', target: 'kf-stockfish', strength: 1 },
    { source: 'knightfall', target: 'kf-dna', strength: 1 },
    { source: 'knightfall', target: 'kf-drawer', strength: 1 },

    { source: 'spectral-suite', target: 'ss-worklet', strength: 1 },
    { source: 'spectral-suite', target: 'ss-chord', strength: 1 },
    { source: 'spectral-suite', target: 'ss-session', strength: 1 },

    { source: 'lattice', target: 'lat-diamond', strength: 1 },
    { source: 'lattice', target: 'lat-raycast', strength: 1 },
    { source: 'lattice', target: 'diamondmind', strength: 0.8 },

    { source: 'rocksmith-forge', target: 'rf-decrypt', strength: 1 },
    { source: 'rocksmith-forge', target: 'rf-patcher', strength: 1 },

    { source: 'ios-training-suite', target: 'ios-arkit', strength: 1 },
    { source: 'ios-training-suite', target: 'ios-coreml', strength: 1 },
    { source: 'ios-training-suite', target: 'ios-nlp', strength: 1 },

    { source: 'omnilearn', target: 'spectral-suite', strength: 0.7 },
    { source: 'omnilearn', target: 'kf-dna', strength: 0.5 },

    // Cross-cutting tag interconnections
    { source: 'tag-astp', target: 'fahcues', strength: 0.9 },
    { source: 'tag-astp', target: 'tablerun', strength: 0.9 },
    { source: 'tag-astp', target: 'knightfall', strength: 0.9 },
    { source: 'tag-astp', target: 'spectral-suite', strength: 0.9 },
    { source: 'tag-astp', target: 'lattice', strength: 0.9 },
    { source: 'tag-astp', target: 'rocksmith-forge', strength: 0.9 },

    { source: 'tag-localfirst', target: 'tablerun', strength: 0.9 },
    { source: 'tag-localfirst', target: 'lattice', strength: 0.8 },
    { source: 'tag-localfirst', target: 'rocksmith-forge', strength: 0.8 },
    { source: 'tag-localfirst', target: 'tr-offline', strength: 1 },

    { source: 'tag-vue3', target: 'fahcues', strength: 0.7 },
    { source: 'tag-vue3', target: 'tablerun', strength: 0.7 },
    { source: 'tag-vue3', target: 'knightfall', strength: 0.7 },
    { source: 'tag-vue3', target: 'lattice', strength: 0.7 },
    { source: 'tag-vue3', target: 'omnilearn', strength: 0.7 },

    { source: 'tag-typescript', target: 'fahcues', strength: 0.6 },
    { source: 'tag-typescript', target: 'tablerun', strength: 0.6 },
    { source: 'tag-typescript', target: 'knightfall', strength: 0.6 },
    { source: 'tag-typescript', target: 'spectral-suite', strength: 0.6 },
    { source: 'tag-typescript', target: 'lattice', strength: 0.6 },

    { source: 'tag-glassmorphism', target: 'kf-drawer', strength: 0.7 },
    { source: 'tag-glassmorphism', target: 'ss-session', strength: 0.7 },
    { source: 'tag-glassmorphism', target: 'fahcues', strength: 0.7 },

    { source: 'tag-physics', target: 'lattice', strength: 0.9 },
    { source: 'tag-physics', target: 'diamondmind', strength: 0.9 },
    { source: 'tag-physics', target: 'ios-arkit', strength: 0.8 },

    // Satellites to nodes
    { source: 'sat-1', target: 'tr-offline', strength: 0.5 },
    { source: 'sat-2', target: 'kf-stockfish', strength: 0.5 },
    { source: 'sat-3', target: 'ss-worklet', strength: 0.5 },
    { source: 'sat-4', target: 'rocksmith-forge', strength: 0.5 },
    { source: 'sat-5', target: 'ios-arkit', strength: 0.5 },
    { source: 'sat-6', target: 'ios-coreml', strength: 0.5 },
    { source: 'sat-7', target: 'tablerun', strength: 0.4 },
    { source: 'sat-8', target: 'fc-ghpages', strength: 0.5 },
    { source: 'sat-9', target: 'tag-glassmorphism', strength: 0.4 },
    { source: 'sat-10', target: 'tag-astp', strength: 0.5 },
  ],
};

