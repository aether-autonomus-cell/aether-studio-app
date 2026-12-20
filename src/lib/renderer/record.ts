/**
 * Recording pipeline — turns the frame renderer into real video/image files.
 *
 * Video: canvas.captureStream(30) + MediaRecorder → .webm Blob (VP9/VP8),
 * rendered in real time so the preview matches the export exactly.
 * Image: single graded frame → JPEG Blob.
 */
import { getCamera } from "./cameras.ts";
import { buildGrade, buildFrameFx, drawFrame, type FrameFx, type FrameTarget, type LookSettings } from "./draw.ts";
import { hashString } from "./rng.ts";
import { buildScene, type Scene } from "./themes.ts";

export type RenderStage = "parsing" | "building" | "directing" | "grading" | "encoding" | "done";

export interface RenderRequest {
  prompt: string;
  camera: string[];
  durationSec: number;
  width: number;
  height: number;
  genre: string;
  era: string;
  lensMm: string;
  aperture: string;
  lighting: string;
  palette: string;
  seed?: number;
}

export interface RenderResult {
  blob: Blob;
  thumb: Blob;
  width: number;
  height: number;
  theme: string;
  seed: number;
}

const STAGE_LABELS: Record<RenderStage, string> = {
  parsing: "Parsing prompt",
  building: "Building scene",
  directing: "Directing camera",
  grading: "Grading film",
  encoding: "Encoding video",
  done: "Done",
};

export function stageLabel(stage: RenderStage): string {
  return STAGE_LABELS[stage];
}

function resolveSeed(req: RenderRequest): number {
  if (typeof req.seed === "number") return req.seed >>> 0;
  return hashString(
    [req.prompt, req.camera.join(","), req.genre, req.era, req.lighting, req.palette, req.lensMm].join("|"),
  );
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function pickMime(): string {
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  for (const m of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

function buildTarget(width: number, height: number): { target: FrameTarget; main: HTMLCanvasElement; fx: FrameFx } {
  const main = makeCanvas(width, height);
  const scratch = makeCanvas(width, height);
  const mctx = main.getContext("2d", { alpha: false });
  const sctx = scratch.getContext("2d", { alpha: false });
  if (!mctx || !sctx) throw new Error("Canvas 2D is unavailable in this browser.");
  const fx = buildFrameFx();
  return {
    target: { main: mctx, scratch: sctx, fx, width, height },
    main,
    fx,
  };
}

function composeLook(req: RenderRequest): LookSettings {
  return {
    genre: req.genre,
    era: req.era,
    lighting: req.lighting,
    aperture: req.aperture,
    lensMm: req.lensMm,
    paletteId: req.palette,
  };
}

function buildWorld(req: RenderRequest, seed: number): { scene: Scene; look: LookSettings } {
  const worldW = req.width * 1.5;
  const worldH = req.height * 1.5;
  const scene = buildScene({ prompt: req.prompt, seed, paletteId: req.palette, worldW, worldH });
  return { scene, look: composeLook(req) };
}

/** Render a single graded still (used for image mode + thumbnails). */
export async function renderStill(
  req: RenderRequest,
  t = 0.62,
): Promise<{ blob: Blob; theme: string; seed: number; width: number; height: number }> {
  const seed = resolveSeed(req);
  const { scene, look } = buildWorld(req, seed);
  const grade = buildGrade(look, scene.palette);
  const { target, main } = buildTarget(req.width, req.height);
  const cam = getCamera(req.camera, t, req.width, req.height, seed, t * req.durationSec);
  drawFrame(target, scene, cam, grade, t, t * req.durationSec, 0, look);
  const blob = await new Promise<Blob | null>((resolve) => main.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("Could not encode the still image.");
  return { blob, theme: scene.theme, seed, width: req.width, height: req.height };
}

export interface RenderVideoOptions {
  request: RenderRequest;
  signal?: AbortSignal;
  onStage?: (stage: RenderStage, progress: number) => void;
  /** Receives the live canvas so the UI can mount it as a real-time preview. */
  onCanvas?: (canvas: HTMLCanvasElement) => void;
}

/** Render a full clip in real time and encode it to a downloadable blob. */
export async function renderVideo(opts: RenderVideoOptions): Promise<RenderResult> {
  const req = opts.request;
  const { onStage, signal } = opts;

  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    throw new Error("Video recording needs a real browser (MediaRecorder unavailable).");
  }

  onStage?.("parsing", 0);
  const seed = resolveSeed(req);
  const { scene, look } = buildWorld(req, seed);
  const grade = buildGrade(look, scene.palette);
  const { target, main } = buildTarget(req.width, req.height);
  onStage?.("building", 0.03);

  const fps = 30;
  const stream = main.captureStream(fps);
  const mime = pickMime();
  const bitrate = Math.min(9_000_000, Math.max(2_000_000, Math.round(req.width * req.height * 14)));
  const recorder = new MediaRecorder(stream, {
    ...(mime ? { mimeType: mime } : {}),
    videoBitsPerSecond: bitrate,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const finished = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      const type = mime || recorder.mimeType || "video/webm";
      resolve(new Blob(chunks, { type }));
    };
    recorder.onerror = (e) => reject((e as ErrorEvent).error ?? new Error("MediaRecorder failed"));
  });

  const durationMs = Math.max(1, req.durationSec) * 1000;
  opts.onCanvas?.(main);
  const start = performance.now();
  let frame = 0;
  let rafId = 0;
  let stopped = false;

  const abort = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    try {
      if (recorder.state !== "inactive") recorder.stop();
    } catch {
      /* recorder already stopped */
    }
  };
  signal?.addEventListener("abort", abort, { once: true });

  onStage?.("directing", 0.05);
  recorder.start(250);

  await new Promise<void>((resolve, reject) => {
    const tick = () => {
      if (stopped) {
        reject(signal?.reason ?? new DOMException("Rendering aborted", "AbortError"));
        return;
      }
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / durationMs);
      const absT = elapsed / 1000;
      const cam = getCamera(req.camera, t, req.width, req.height, seed, absT);
      drawFrame(target, scene, cam, grade, t, absT, frame, look);
      frame += 1;
      onStage?.(t < 0.92 ? "directing" : "encoding", 0.05 + t * 0.9);
      if (t >= 1) {
        // Hold the last frame briefly so the encoder flushes cleanly.
        setTimeout(() => {
          stopped = true;
          try {
            if (recorder.state !== "inactive") recorder.stop();
          } catch (err) {
            reject(err);
            return;
          }
          resolve();
        }, 220);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  });

  signal?.removeEventListener("abort", abort);
  const blob = await finished;
  onStage?.("grading", 0.99);

  // Thumbnail from a flattering mid frame.
  const thumbT = 0.62;
  const cam = getCamera(req.camera, thumbT, req.width, req.height, seed, thumbT * req.durationSec);
  drawFrame(target, scene, cam, grade, thumbT, thumbT * req.durationSec, frame, look);
  const thumb =
    (await new Promise<Blob | null>((resolve) => main.toBlob(resolve, "image/jpeg", 0.82))) ??
    new Blob([], { type: "image/jpeg" });

  onStage?.("done", 1);
  return { blob, thumb, width: req.width, height: req.height, theme: scene.theme, seed };
}
