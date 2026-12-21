/**
 * Scene themes — procedural cinematic worlds built once per generation,
 * then drawn every frame with camera transforms on top.
 */
import { hashString, mulberry32, randRange, type Rng } from "./rng.ts";

export type ThemeId =
  | "neon-city"
  | "cosmos"
  | "ocean"
  | "mountains"
  | "forest"
  | "desert"
  | "noir-rain"
  | "synthwave"
  | "studio";

export interface Palette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  glow: string;
  accent: string;
  silhouetteFar: string;
  silhouetteNear: string;
  particle: string;
}

const THEME_PALETTES: Record<ThemeId, Palette> = {
  "neon-city": {
    skyTop: "#0a0a1f",
    skyMid: "#1b1038",
    skyBottom: "#4a1b52",
    glow: "#ff4fd8",
    accent: "#4ff0ff",
    silhouetteFar: "#141227",
    silhouetteNear: "#07060f",
    particle: "#ffd9f5",
  },
  cosmos: {
    skyTop: "#02030c",
    skyMid: "#0b1035",
    skyBottom: "#25144d",
    glow: "#8b5cf6",
    accent: "#4ff0ff",
    silhouetteFar: "#0a0c1f",
    silhouetteNear: "#04050d",
    particle: "#dfe6ff",
  },
  ocean: {
    skyTop: "#0b1e3d",
    skyMid: "#24558f",
    skyBottom: "#f4a261",
    glow: "#ffd166",
    accent: "#9be7ff",
    silhouetteFar: "#123a5f",
    silhouetteNear: "#08243d",
    particle: "#fff4d6",
  },
  mountains: {
    skyTop: "#101a33",
    skyMid: "#33477a",
    skyBottom: "#e88f6a",
    glow: "#ffc38a",
    accent: "#cfe3ff",
    silhouetteFar: "#2a3350",
    silhouetteNear: "#131828",
    particle: "#eef3ff",
  },
  forest: {
    skyTop: "#0c1a14",
    skyMid: "#1d3a2b",
    skyBottom: "#7fb069",
    glow: "#ffe9a8",
    accent: "#b7f0c3",
    silhouetteFar: "#16301f",
    silhouetteNear: "#08150d",
    particle: "#e9ffd9",
  },
  desert: {
    skyTop: "#2b1d4a",
    skyMid: "#c15c3b",
    skyBottom: "#f4c56a",
    glow: "#fff1c2",
    accent: "#ffd9a0",
    silhouetteFar: "#8a4f33",
    silhouetteNear: "#3d2117",
    particle: "#ffe9c4",
  },
  "noir-rain": {
    skyTop: "#05070c",
    skyMid: "#0d1220",
    skyBottom: "#1a2233",
    glow: "#9fb4ff",
    accent: "#e8ecff",
    silhouetteFar: "#0f1422",
    silhouetteNear: "#04060a",
    particle: "#c9d4ff",
  },
  synthwave: {
    skyTop: "#12042e",
    skyMid: "#43106e",
    skyBottom: "#ff2e97",
    glow: "#ff8a3d",
    accent: "#4ff0ff",
    silhouetteFar: "#1d0b45",
    silhouetteNear: "#0a0320",
    particle: "#ffd6f2",
  },
  studio: {
    skyTop: "#14161d",
    skyMid: "#232733",
    skyBottom: "#3a3f52",
    glow: "#f5e9c8",
    accent: "#cbb8ff",
    silhouetteFar: "#1b1e29",
    silhouetteNear: "#0d0f15",
    particle: "#f7f2e4",
  },
};

/** Director-panel palette overrides (applied on top of any theme). */
export const PALETTE_OVERRIDES: Record<string, Partial<Palette>> = {
  teal_orange: { skyTop: "#04252b", skyMid: "#0d5b66", skyBottom: "#ff8c42", glow: "#ff9e4f", accent: "#3ee6d2" },
  mono: { skyTop: "#0a0a0a", skyMid: "#2c2c2c", skyBottom: "#8f8f8f", glow: "#ffffff", accent: "#d9d9d9", particle: "#ffffff" },
  pastel: { skyTop: "#8fb8ff", skyMid: "#c9a7ff", skyBottom: "#ffd6e4", glow: "#fff3c4", accent: "#ffb3d1", particle: "#ffffff" },
  cyber_neon: { skyTop: "#050014", skyMid: "#22004d", skyBottom: "#ff00a8", glow: "#00f0ff", accent: "#ff00e5", particle: "#b8faff" },
  earthy: { skyTop: "#2c2416", skyMid: "#6b5b3e", skyBottom: "#c8a96e", glow: "#f2d8a7", accent: "#d9b38c" },
  blood_moon: { skyTop: "#0b0004", skyMid: "#38060f", skyBottom: "#8f1d1d", glow: "#ff4d4d", accent: "#ffb3b3", particle: "#ffd9d9" },
};

const THEME_KEYWORDS: Array<[ThemeId, string[]]> = [
  ["neon-city", ["city", "urban", "street", "tokyo", "cyber", "neon", "skyline", "traffic", "downtown", "metropolis", "rainy street"]],
  ["cosmos", ["space", "star", "galaxy", "cosmic", "planet", "nebula", "orbit", "astronaut", "universe", "moon base"]],
  ["ocean", ["ocean", "sea", "beach", "wave", "water", "island", "sail", "coast", "underwater", "surf"]],
  ["mountains", ["mountain", "peak", "hill", "valley", "alpine", "cliff", "summit", "canyon"]],
  ["forest", ["forest", "tree", "jungle", "woods", "leaf", "grove", "nature", "moss"]],
  ["desert", ["desert", "dune", "sand", "sahara", "arid", "oasis", "canyon sunset"]],
  ["noir-rain", ["noir", "detective", "rain", "shadow", "alley", "crime", "mystery", "fog", "mist", "night"]],
  ["synthwave", ["synthwave", "retro", "80s", "vaporwave", "arcade", "grid", "outrun"]],
  ["studio", ["portrait", "person", "woman", "man", "face", "model", "studio", "fashion", "interview", "selfie"]],
];

export function themeFromPrompt(prompt: string, seed: number): ThemeId {
  const lower = prompt.toLowerCase();
  for (const [theme, words] of THEME_KEYWORDS) {
    if (words.some((w) => lower.includes(w))) return theme;
  }
  const ids: ThemeId[] = [
    "neon-city",
    "cosmos",
    "ocean",
    "mountains",
    "forest",
    "desert",
    "synthwave",
    "studio",
    "noir-rain",
  ];
  return ids[seed % ids.length];
}

export function resolvePalette(theme: ThemeId, paletteId: string): Palette {
  const base = THEME_PALETTES[theme];
  const override = PALETTE_OVERRIDES[paletteId];
  return override ? { ...base, ...override } : base;
}

/* ------------------------------------------------------------ scene data */

export interface Building {
  x: number;
  w: number;
  h: number;
  windows: Array<{ wx: number; wy: number; lit: boolean; warm: boolean }>;
}

export interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  depth: number;
}

export interface Particle {
  x: number;
  y: number;
  r: number;
  depth: number;
  speed: number;
  phase: number;
}

export interface Ridge {
  /** Normalized heights (0..1) sampled across the world width. */
  points: number[];
  depth: number;
}

export interface Tree {
  x: number;
  h: number;
  w: number;
  depth: number;
}

export interface Scene {
  theme: ThemeId;
  palette: Palette;
  seed: number;
  worldW: number;
  worldH: number;
  buildings: Building[];
  stars: Star[];
  particles: Particle[];
  ridges: Ridge[];
  trees: Tree[];
  clouds: Array<{ x: number; y: number; w: number; depth: number }>;
  horizon: number;
}

function buildBuildings(rng: Rng, worldW: number, horizon: number): Building[] {
  const buildings: Building[] = [];
  let x = -worldW * 0.05;
  while (x < worldW * 1.05) {
    const w = randRange(rng, worldW * 0.035, worldW * 0.085);
    const h = randRange(rng, horizon * 0.28, horizon * 0.95);
    const windows: Building["windows"] = [];
    const cols = Math.max(2, Math.floor(w / (worldW * 0.012)));
    const rows = Math.max(3, Math.floor(h / (worldW * 0.02)));
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        if (rng() < 0.42) {
          windows.push({
            wx: (c + 0.5) / cols,
            wy: (r + 0.5) / rows,
            lit: rng() < 0.75,
            warm: rng() < 0.55,
          });
        }
      }
    }
    buildings.push({ x, w, h, windows });
    x += w + randRange(rng, worldW * 0.004, worldW * 0.02);
  }
  return buildings;
}

function buildStars(rng: Rng, worldW: number, worldH: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < 220; i += 1) {
    stars.push({
      x: rng() * worldW,
      y: rng() * worldH * 0.72,
      r: randRange(rng, 0.4, 1.9),
      phase: rng() * Math.PI * 2,
      depth: randRange(rng, 0.15, 0.6),
    });
  }
  return stars;
}

function buildParticles(rng: Rng, worldW: number, worldH: number, count: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: rng() * worldW,
      y: rng() * worldH,
      r: randRange(rng, 0.8, 3.2),
      depth: randRange(rng, 0.3, 1),
      speed: randRange(rng, 0.008, 0.05),
      phase: rng() * Math.PI * 2,
    });
  }
  return particles;
}

function buildRidges(rng: Rng, worldW: number, base: number, amp: number, steps: number, depth: number): Ridge {
  const points: number[] = [];
  let v = 0.5;
  for (let i = 0; i <= steps; i += 1) {
    v += randRange(rng, -0.22, 0.22);
    v = Math.max(0.08, Math.min(1, v));
    points.push(base + (v - 0.5) * amp);
  }
  return { points, depth };
}

function buildTrees(rng: Rng, worldW: number, worldH: number): Tree[] {
  const trees: Tree[] = [];
  for (let i = 0; i < 46; i += 1) {
    trees.push({
      x: rng() * worldW,
      h: randRange(rng, worldH * 0.1, worldH * 0.3),
      w: randRange(rng, worldW * 0.012, worldW * 0.04),
      depth: randRange(rng, 0.45, 1),
    });
  }
  trees.sort((a, b) => a.depth - b.depth);
  return trees;
}

function buildClouds(rng: Rng, worldW: number, worldH: number): Array<{ x: number; y: number; w: number; depth: number }> {
  const clouds: Array<{ x: number; y: number; w: number; depth: number }> = [];
  for (let i = 0; i < 7; i += 1) {
    clouds.push({
      x: rng() * worldW,
      y: randRange(rng, worldH * 0.08, worldH * 0.4),
      w: randRange(rng, worldW * 0.16, worldW * 0.38),
      depth: randRange(rng, 0.12, 0.4),
    });
  }
  return clouds;
}

export interface BuildSceneOptions {
  prompt: string;
  seed: number;
  paletteId: string;
  worldW: number;
  worldH: number;
}

export function buildScene(opts: BuildSceneOptions): Scene {
  const { prompt, seed, paletteId, worldW, worldH } = opts;
  const combined = hashString(`${prompt}|${seed}`);
  const rng = mulberry32(combined);
  const theme = themeFromPrompt(prompt, combined);
  const palette = resolvePalette(theme, paletteId);
  const horizon = worldH * 0.62;

  return {
    theme,
    palette,
    seed: combined,
    worldW,
    worldH,
    buildings: theme === "neon-city" || theme === "noir-rain" || theme === "synthwave" ? buildBuildings(rng, worldW, horizon) : [],
    stars: theme === "cosmos" || theme === "noir-rain" || theme === "synthwave" ? buildStars(rng, worldW, worldH) : [],
    particles: buildParticles(rng, worldW, worldH, theme === "studio" ? 60 : 34),
    ridges:
      theme === "mountains" || theme === "desert" || theme === "ocean" || theme === "forest"
        ? [
            buildRidges(rng, worldW, horizon - worldH * 0.1, worldH * 0.2, 42, 0.3),
            buildRidges(rng, worldW, horizon - worldH * 0.02, worldH * 0.16, 56, 0.6),
            buildRidges(rng, worldW, horizon + worldH * 0.06, worldH * 0.1, 64, 1),
          ]
        : [],
    trees: theme === "forest" ? buildTrees(rng, worldW, worldH) : [],
    clouds: buildClouds(rng, worldW, worldH),
    horizon,
  };
}
