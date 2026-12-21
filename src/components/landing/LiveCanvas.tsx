import { useEffect, useRef } from "react";
import { buildGrade, buildFrameFx, drawFrame, getCamera, buildScene, type LookSettings } from "@/lib/renderer";

interface LiveCanvasProps {
  prompt: string;
  camera: string[];
  look?: Partial<LookSettings>;
  loopSec?: number;
  width: number;
  height: number;
  className?: string;
  seed?: number;
}

/**
 * A continuously looping graded scene — the landing page's live demo.
 * Renders offscreen-style into its own canvas with the exact studio engine.
 */
export function LiveCanvas({
  prompt,
  camera,
  look,
  loopSec = 9,
  width,
  height,
  className,
  seed = 7,
}: LiveCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Stabilize object/array props so the render loop isn't restarted on every parent render.
  const lookKey = JSON.stringify(look ?? {});
  const cameraKey = JSON.stringify(camera);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const scratch = document.createElement("canvas");
    scratch.width = width;
    scratch.height = height;
    const sctx = scratch.getContext("2d", { alpha: false });
    if (!sctx) return;

    const fullLook: LookSettings = {
      genre: "cinematic",
      era: "modern",
      lighting: "golden_hour",
      aperture: "f/2.8",
      lensMm: "35",
      paletteId: "theme",
      ...(JSON.parse(lookKey) as Partial<LookSettings>),
    };
    const camera = JSON.parse(cameraKey) as string[];

    const scene = buildScene({
      prompt,
      seed,
      paletteId: fullLook.paletteId,
      worldW: width * 1.5,
      worldH: height * 1.5,
    });
    const grade = buildGrade(fullLook, scene.palette);
    const fx = buildFrameFx();
    const target = { main: ctx, scratch: sctx, fx, width, height };

    const reduced =
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let frame = 0;
    const start = performance.now();

    const drawAt = (now: number) => {
      const elapsed = (now - start) / 1000;
      const t = ((now - start) / 1000 / loopSec) % 1;
      const cam = getCamera(camera, t, width, height, seed, elapsed);
      drawFrame(target, scene, cam, grade, t, elapsed, frame, fullLook);
      frame += 1;
    };

    if (reduced) {
      drawAt(start + loopSec * 350);
      return;
    }

    const loop = (now: number) => {
      drawAt(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [prompt, cameraKey, lookKey, loopSec, width, height, seed]);

  return <canvas ref={ref} width={width} height={height} className={className} aria-hidden="true" />;
}
