/**
 * Camera moves — the Higgsfield-style heart of KathaRift.
 *
 * A generation may chain up to 3 moves; each move owns an equal slice of the
 * timeline and slices cross-fade so the cut between moves never pops.
 */
import { wobble } from "./rng.ts";

export interface CameraTransform {
  /** Uniform scale (world zoom). */
  s: number;
  /** Pan in canvas pixels (positive tx = world shifts right). */
  tx: number;
  ty: number;
  /** Rotation in radians. */
  rot: number;
  /** Extra handheld shake amplitude in pixels (added on top of tx/ty). */
  shake: number;
  /** Motion-smear amount 0..1 (whip pan streaks). */
  smear: number;
}

const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutQuart = (u: number) => 1 - Math.pow(1 - u, 4);
const easeInQuart = (u: number) => u * u * u * u;
const easeOutExpo = (u: number) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u));
const easeInExpo = (u: number) => (u <= 0 ? 0 : Math.pow(2, 10 * u - 10));
const linear = (u: number) => u;

function lerp(a: number, b: number, w: number): number {
  return a + (b - a) * w;
}

/** Log-lerp for scale so zoom blends feel optically even. */
function lerpScale(a: number, b: number, w: number): number {
  return Math.exp(lerp(Math.log(a), Math.log(b), w));
}

function blend(a: CameraTransform, b: CameraTransform, w: number): CameraTransform {
  return {
    s: lerpScale(a.s, b.s, w),
    tx: lerp(a.tx, b.tx, w),
    ty: lerp(a.ty, b.ty, w),
    rot: lerp(a.rot, b.rot, w),
    shake: lerp(a.shake, b.shake, w),
    smear: lerp(a.smear, b.smear, w),
  };
}

const IDENTITY: CameraTransform = { s: 1, tx: 0, ty: 0, rot: 0, shake: 0, smear: 0 };

/**
 * Evaluate one move at local progress u ∈ [0,1].
 * `absT` is seconds since generation start (drives continuous shake/noise).
 * `w`/`h` give the canvas size so pans are resolution-independent.
 */
export function evaluateMove(
  id: string,
  u: number,
  absT: number,
  w: number,
  h: number,
  seed: number,
): CameraTransform {
  const T = { ...IDENTITY };
  switch (id) {
    case "dolly_in":
      T.s = lerp(1, 1.42, easeInOutCubic(u));
      break;
    case "dolly_out":
      T.s = lerp(1.5, 1, easeInOutCubic(u));
      break;
    case "push_in":
      T.s = lerp(1, 1.16, linear(u));
      break;
    case "pull_out":
      T.s = lerp(1.2, 1, easeOutQuart(u));
      break;
    case "orbit": {
      const a = easeInOutCubic(u) * Math.PI * 2;
      T.s = 1.14;
      T.tx = Math.sin(a) * w * 0.085;
      T.rot = Math.sin(a) * 0.045;
      T.ty = Math.sin(a * 2) * h * 0.012;
      break;
    }
    case "crash_zoom": {
      // Hold, then snap in hard with a settle.
      if (u < 0.35) T.s = 1;
      else {
        const v = (u - 0.35) / 0.65;
        T.s = lerp(1, 1.85, easeOutExpo(v));
        T.shake = (1 - easeOutQuart(v)) * 7;
      }
      break;
    }
    case "whip_pan": {
      const v = easeInQuart(Math.min(1, u * 1.15));
      T.s = 1.08;
      T.tx = lerp(-w * 0.2, w * 0.2, v);
      T.smear = Math.sin(Math.min(1, u) * Math.PI) * 1;
      T.shake = T.smear * 3;
      break;
    }
    case "handheld": {
      T.s = 1.06;
      T.tx = wobble(absT * 1.6, seed) * w * 0.014;
      T.ty = wobble(absT * 1.9 + 40, seed) * h * 0.014;
      T.rot = wobble(absT * 1.2 + 90, seed) * 0.03;
      T.shake = 1.4;
      break;
    }
    case "crane_up":
      T.s = 1.1;
      T.ty = lerp(h * 0.16, -h * 0.14, easeInOutCubic(u));
      T.rot = lerp(0.02, -0.012, u);
      break;
    case "crane_down":
      T.s = 1.1;
      T.ty = lerp(-h * 0.14, h * 0.16, easeInOutCubic(u));
      T.rot = lerp(-0.02, 0.012, u);
      break;
    case "truck_left":
      T.s = 1.1;
      T.tx = lerp(w * 0.14, -w * 0.14, easeInOutCubic(u));
      break;
    case "truck_right":
      T.s = 1.1;
      T.tx = lerp(-w * 0.14, w * 0.14, easeInOutCubic(u));
      break;
    case "dolly_zoom": {
      // Push in while the field of view opens (scale up + world pan counter).
      const v = easeInOutCubic(u);
      T.s = lerp(1, 1.45, v);
      T.tx = lerp(0, -w * 0.05, v);
      T.ty = lerp(0, h * 0.03, v);
      break;
    }
    case "static":
    default:
      // Locked off — a hair of life so it never looks like a frozen PNG.
      T.s = 1 + Math.sin(absT * 0.8) * 0.004;
      break;
  }
  return T;
}

const CROSSFADE = 0.16;

/**
 * Evaluate the full camera chain at global t ∈ [0,1].
 * Returns the blended transform for the active segment.
 */
export function getCamera(
  chain: string[],
  t: number,
  w: number,
  h: number,
  seed: number,
  absT: number,
): CameraTransform {
  const moves = chain.length > 0 ? chain : ["static"];
  const n = moves.length;
  const tt = Math.min(1, Math.max(0, t));
  const segF = tt * n;
  const idx = Math.min(n - 1, Math.floor(segF));
  const u = segF - idx;
  const current = evaluateMove(moves[idx], u, absT, w, h, seed + idx * 131);

  if (idx === 0 || u >= CROSSFADE) return current;
  const prev = evaluateMove(moves[idx - 1], 1, absT, w, h, seed + (idx - 1) * 131);
  return blend(prev, current, u / CROSSFADE);
}
