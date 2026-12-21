/** Deterministic randomness for the KathaRift render engine. */

/** FNV-1a — stable string hash (seed derivation from prompts). */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 — tiny fast PRNG, returns floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = () => number;

export function randRange(rng: Rng, min: number, max: number): number {
  return min + rng() * (max - min);
}

export function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(randRange(rng, min, max + 1));
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

/** Smooth pseudo-noise in [-1, 1] — sum of incommensurate sines (handheld shake). */
export function wobble(t: number, seed: number): number {
  const s = (seed % 97) * 0.13;
  return (
    Math.sin(t * 6.1 + s) * 0.55 +
    Math.sin(t * 13.7 + s * 2.3) * 0.3 +
    Math.sin(t * 29.3 + s * 4.7) * 0.15
  );
}
