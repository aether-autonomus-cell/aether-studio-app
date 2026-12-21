/**
 * KathaRift AI Studio — shared product spec.
 *
 * Single source of truth for camera moves, director-panel options, models and
 * generation parameters. Imported by the studio UI, the render engine and the
 * MCP server, so an agent calling the API sees exactly what the UI offers.
 */
import { z } from "zod";

/* ------------------------------------------------------------------ camera */

export interface CameraMove {
  id: string;
  label: string;
  hint: string;
  /** Phrase appended to diffusion prompts for the Colab GPU pipeline. */
  phrase: string;
}

export const CAMERA_MOVES: CameraMove[] = [
  { id: "static", label: "Locked Off", hint: "Tripod still, breathing room only", phrase: "static locked-off camera, tripod shot" },
  { id: "dolly_in", label: "Dolly In", hint: "Camera glides toward the subject", phrase: "slow cinematic dolly in toward the subject" },
  { id: "dolly_out", label: "Dolly Out", hint: "Camera eases back to reveal the scene", phrase: "slow cinematic dolly out revealing the scene" },
  { id: "push_in", label: "Push In", hint: "Subtle creeping zoom, tension builder", phrase: "subtle slow push in, gentle tension" },
  { id: "pull_out", label: "Pull Out", hint: "Gentle retreat, widening the frame", phrase: "gentle pull out, widening view" },
  { id: "orbit", label: "360° Orbit", hint: "Camera circles the subject", phrase: "smooth 360 degree orbit around the subject" },
  { id: "crash_zoom", label: "Crash Zoom", hint: "Snappy zoom snap — action-movie energy", phrase: "fast crash zoom, high energy action shot" },
  { id: "whip_pan", label: "Whip Pan", hint: "Blazing horizontal smear", phrase: "fast whip pan with motion blur" },
  { id: "handheld", label: "Handheld", hint: "Documentary shake, alive and raw", phrase: "handheld camera, documentary shake" },
  { id: "crane_up", label: "Crane Up", hint: "Rise up and over the scene", phrase: "crane shot rising upward" },
  { id: "crane_down", label: "Crane Down", hint: "Descend into the world", phrase: "crane shot descending into the scene" },
  { id: "truck_left", label: "Truck Left", hint: "Slide left on rails", phrase: "lateral tracking shot moving left" },
  { id: "truck_right", label: "Truck Right", hint: "Slide right on rails", phrase: "lateral tracking shot moving right" },
  { id: "dolly_zoom", label: "Dolly Zoom", hint: "Vertigo effect — background warps", phrase: "dolly zoom vertigo effect, warping background" },
];

export const CAMERA_MOVE_IDS = CAMERA_MOVES.map((m) => m.id);
export const MAX_CAMERA_CHAIN = 3;

export function cameraMove(id: string | null | undefined): CameraMove | undefined {
  return CAMERA_MOVES.find((m) => m.id === id);
}

/* --------------------------------------------------------------- director */

export interface Option {
  id: string;
  label: string;
  hint?: string;
}

export const GENRES: Option[] = [
  { id: "cinematic", label: "Cinematic", hint: "Balanced film look" },
  { id: "action", label: "Action", hint: "Fast, punchy, high contrast" },
  { id: "romance", label: "Romance", hint: "Soft light, warm bloom" },
  { id: "scifi", label: "Sci-Fi", hint: "Cold light, deep futures" },
  { id: "horror", label: "Horror", hint: "Shadow, grain, dread" },
  { id: "documentary", label: "Documentary", hint: "Natural, honest, observed" },
  { id: "anime", label: "Anime", hint: "Bold color, sky-heavy framing" },
  { id: "noir", label: "Noir", hint: "Hard shadow, moral grey" },
];

export const ERAS: Option[] = [
  { id: "modern", label: "Modern", hint: "Clean digital master" },
  { id: "film70s", label: '70s Film', hint: "Warm halation, heavy grain" },
  { id: "vhs90s", label: "90s VHS", hint: "Tracking lines, tape softness" },
  { id: "cyberpunk", label: "Cyberpunk", hint: "Magenta / cyan split glow" },
  { id: "classic_noir", label: "Classic Noir", hint: "Silver-halide monochrome" },
  { id: "dream", label: "Dreamy", hint: "Bloom, haze, pastel wash" },
];

export const LENSES: Option[] = [
  { id: "14", label: "14mm", hint: "Ultra wide — vast worlds" },
  { id: "24", label: "24mm", hint: "Wide — environment first" },
  { id: "35", label: "35mm", hint: "Storyteller's lens" },
  { id: "50", label: "50mm", hint: "Natural human eye" },
  { id: "85", label: "85mm", hint: "Portrait compression" },
];

export const APERTURES = ["f/1.4", "f/2", "f/2.8", "f/4", "f/5.6", "f/8", "f/11", "f/16"] as const;

export const LIGHTINGS: Option[] = [
  { id: "golden_hour", label: "Golden Hour" },
  { id: "neon_night", label: "Neon Night" },
  { id: "studio_soft", label: "Studio Soft" },
  { id: "overcast", label: "Overcast" },
  { id: "candlelight", label: "Candlelight" },
  { id: "moonlit", label: "Moonlit" },
  { id: "harsh_noon", label: "Harsh Noon" },
];

export const PALETTES: Option[] = [
  { id: "theme", label: "Auto" },
  { id: "teal_orange", label: "Teal & Orange" },
  { id: "mono", label: "Mono Noir" },
  { id: "pastel", label: "Pastel Dream" },
  { id: "cyber_neon", label: "Cyber Neon" },
  { id: "earthy", label: "Earthy" },
  { id: "blood_moon", label: "Blood Moon" },
];

/* ---------------------------------------------------------------- models */

export interface ModelInfo {
  id: string;
  label: string;
  badge: string;
  hint: string;
  kind: "instant" | "colab";
}

export const MODELS: ModelInfo[] = [
  {
    id: "kr-instant-v2",
    label: "KR Instant v2",
    badge: "INSTANT",
    hint: "Synthetic procedural animation in your browser, saved as WebM — not AI-generated video.",
    kind: "instant",
  },
  {
    id: "kr-cinema-colab",
    label: "KR Cinema · Colab",
    badge: "FREE GPU",
    hint: "Experimental open-source diffusion notebook; Colab GPU path is untested and subject to availability.",
    kind: "colab",
  },
];

/* --------------------------------------------------------------- framing */

export interface AspectRatio {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const ASPECT_RATIOS: AspectRatio[] = [
  { id: "9:16", label: "9:16", width: 720, height: 1280 },
  { id: "1:1", label: "1:1", width: 720, height: 720 },
  { id: "4:5", label: "4:5", width: 720, height: 900 },
  { id: "16:9", label: "16:9", width: 1280, height: 720 },
];

export const DURATIONS = [3, 5, 8] as const;
export const RESOLUTIONS = [720, 1080] as const;

export function aspectRatio(id: string): AspectRatio {
  return ASPECT_RATIOS.find((a) => a.id === id) ?? ASPECT_RATIOS[0];
}

/**
 * Output pixel size for an aspect + resolution.
 * `resolution` is the short edge (720p → 720×1280 vertical, 1280×720
 * landscape, 720×900 for 4:5 — the usual naming for both orientations).
 */
export function outputSize(aspectId: string, resolution: number): { width: number; height: number } {
  const a = aspectRatio(aspectId);
  const scale = resolution / Math.min(a.width, a.height);
  return { width: Math.round(a.width * scale), height: Math.round(a.height * scale) };
}

/* ------------------------------------------------------------ generations */

export const GenerationParamsSchema = z.object({
  prompt: z.string().min(1).max(2000),
  camera: z.array(z.enum(CAMERA_MOVE_IDS as [string, ...string[]])).max(MAX_CAMERA_CHAIN).default([]),
  model: z.enum(["kr-instant-v2", "kr-cinema-colab"]).default("kr-instant-v2"),
  aspect: z.enum(["9:16", "1:1", "4:5", "16:9"]).default("9:16"),
  durationSec: z.union([z.literal(3), z.literal(5), z.literal(8)]).default(5),
  resolution: z.union([z.literal(720), z.literal(1080)]).default(720),
  genre: z.string().default("cinematic"),
  era: z.string().default("modern"),
  lensMm: z.enum(["14", "24", "35", "50", "85"]).default("35"),
  aperture: z.string().default("f/2.8"),
  lighting: z.string().default("golden_hour"),
  palette: z.string().default("theme"),
  seed: z.number().int().nonnegative().optional(),
});

export type GenerationParams = z.infer<typeof GenerationParamsSchema>;

export const GENERATION_STATUS = ["queued", "rendering", "ready", "failed"] as const;
export type GenerationStatus = (typeof GENERATION_STATUS)[number];

/* ---------------------------------------------------------------- helpers */

export function pickOption(options: Option[], id: string, fallback: Option): Option {
  return options.find((o) => o.id === id) ?? fallback;
}
