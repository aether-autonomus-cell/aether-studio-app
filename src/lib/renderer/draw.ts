/**
 * Frame renderer — draws one cinematic frame of a Scene under a CameraTransform,
 * then applies the director's grade (era, genre, lighting, palette, lens, aperture).
 *
 * Two-pass design: world → scratch canvas, composite + grade → main canvas.
 * The main canvas is what MediaRecorder captures.
 */
import type { CameraTransform } from "./cameras.ts";
import type { Palette, Scene } from "./themes.ts";

export interface GradePlan {
  filter: string;
  bloom: number;
  bloomBlur: number;
  grain: number;
  vignette: number;
  overlays: Array<{ color: string; comp: GlobalCompositeOperation; alpha: number }>;
  scanlines: boolean;
  tracking: boolean;
  vignetteBias: number;
}

export interface LookSettings {
  genre: string;
  era: string;
  lighting: string;
  aperture: string;
  lensMm: string;
  paletteId: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/* ------------------------------------------------------------------ grade */

export function buildGrade(look: LookSettings, palette: Palette): GradePlan {
  const filters: string[] = ["contrast(1.04)", "saturate(1.06)"];
  const overlays: GradePlan["overlays"] = [];
  let bloom = 0;
  let grain = 0.05;
  let vignette = 0.34;
  let scanlines = false;
  let tracking = false;
  let vignetteBias = 0;

  switch (look.genre) {
    case "action":
      filters.push("contrast(1.14)", "saturate(1.14)");
      grain = 0.06;
      break;
    case "romance":
      filters.push("saturate(1.08)", "brightness(1.03)");
      overlays.push({ color: "rgba(255,180,190,0.12)", comp: "soft-light", alpha: 1 });
      bloom = 0.34;
      break;
    case "scifi":
      filters.push("contrast(1.1)", "saturate(0.96)");
      overlays.push({ color: "rgba(60,200,255,0.10)", comp: "soft-light", alpha: 1 });
      bloom = 0.2;
      break;
    case "horror":
      filters.push("contrast(1.2)", "saturate(0.72)", "brightness(0.9)");
      overlays.push({ color: "rgba(24,64,36,0.16)", comp: "soft-light", alpha: 1 });
      grain = 0.1;
      vignette = 0.5;
      break;
    case "documentary":
      filters.push("saturate(0.94)");
      grain = 0.045;
      break;
    case "anime":
      filters.push("saturate(1.32)", "brightness(1.05)", "contrast(1.06)");
      bloom = 0.18;
      grain = 0.03;
      break;
    case "noir":
      filters.push("grayscale(0.92)", "contrast(1.32)");
      grain = 0.09;
      vignette = 0.46;
      break;
  }

  switch (look.era) {
    case "film70s":
      filters.push("sepia(0.2)", "contrast(1.06)");
      overlays.push({ color: "rgba(255,164,72,0.12)", comp: "soft-light", alpha: 1 });
      bloom = Math.max(bloom, 0.26);
      grain = Math.max(grain, 0.11);
      vignette = Math.max(vignette, 0.42);
      break;
    case "vhs90s":
      filters.push("saturate(1.16)", "contrast(0.96)", "brightness(1.03)");
      grain = Math.max(grain, 0.08);
      scanlines = true;
      tracking = true;
      vignette = 0.3;
      break;
    case "cyberpunk":
      filters.push("contrast(1.12)", "saturate(1.24)");
      overlays.push(
        { color: "rgba(255,0,170,0.12)", comp: "overlay", alpha: 1 },
        { color: "rgba(0,240,255,0.10)", comp: "soft-light", alpha: 1 },
      );
      bloom = Math.max(bloom, 0.4);
      break;
    case "classic_noir":
      filters.push("grayscale(1)", "contrast(1.4)");
      grain = Math.max(grain, 0.1);
      vignette = 0.52;
      break;
    case "dream":
      filters.push("brightness(1.06)", "saturate(1.12)");
      overlays.push({ color: "rgba(255,214,240,0.10)", comp: "soft-light", alpha: 1 });
      bloom = Math.max(bloom, 0.46);
      grain = 0.035;
      vignette = 0.26;
      break;
  }

  switch (look.lighting) {
    case "golden_hour":
      filters.push("sepia(0.1)", "saturate(1.08)");
      overlays.push({ color: "rgba(255,170,80,0.12)", comp: "soft-light", alpha: 1 });
      break;
    case "neon_night":
      filters.push("contrast(1.1)", "saturate(1.12)");
      overlays.push({ color: "rgba(130,60,255,0.14)", comp: "soft-light", alpha: 1 });
      bloom = Math.max(bloom, 0.3);
      break;
    case "studio_soft":
      filters.push("brightness(1.03)");
      break;
    case "overcast":
      filters.push("saturate(0.84)", "brightness(1.03)");
      overlays.push({ color: "rgba(165,180,205,0.12)", comp: "soft-light", alpha: 1 });
      break;
    case "candlelight":
      filters.push("sepia(0.26)", "brightness(0.99)");
      overlays.push({ color: "rgba(255,150,50,0.16)", comp: "soft-light", alpha: 1 });
      bloom = Math.max(bloom, 0.24);
      break;
    case "moonlit":
      filters.push("brightness(0.93)", "contrast(1.06)");
      overlays.push({ color: "rgba(84,120,255,0.16)", comp: "soft-light", alpha: 1 });
      break;
    case "harsh_noon":
      filters.push("contrast(1.16)", "brightness(1.02)");
      break;
  }

  if (look.paletteId !== "theme") {
    overlays.push({ color: hexToRgba(palette.accent, 0.12), comp: "soft-light", alpha: 1 });
  }

  const f = parseFloat(look.aperture.replace("f/", "")) || 2.8;
  if (f <= 2) vignetteBias = 0.08;

  const wide = parseFloat(look.lensMm) <= 14 ? 0.06 : 0;

  return {
    filter: filters.join(" "),
    bloom,
    bloomBlur: 16,
    grain,
    vignette: vignette + wide,
    overlays,
    scanlines,
    tracking,
    vignetteBias,
  };
}

/* -------------------------------------------------------------- frame fx */

export interface FrameFx {
  grainTiles: HTMLCanvasElement[];
  scanTile: HTMLCanvasElement;
  bokeh: HTMLCanvasElement;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function buildFrameFx(): FrameFx {
  const grainTiles: HTMLCanvasElement[] = [];
  for (let n = 0; n < 4; n += 1) {
    const tile = makeCanvas(160, 160);
    const tctx = tile.getContext("2d");
    if (tctx) {
      const img = tctx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 108 + Math.floor(Math.random() * 96);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      tctx.putImageData(img, 0, 0);
    }
    grainTiles.push(tile);
  }

  const scanTile = makeCanvas(4, 4);
  const sctx = scanTile.getContext("2d");
  if (sctx) {
    sctx.fillStyle = "rgba(0,0,0,0.55)";
    sctx.fillRect(0, 0, 4, 2);
  }

  const bokeh = makeCanvas(64, 64);
  const bctx = bokeh.getContext("2d");
  if (bctx) {
    const g = bctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.55, "rgba(255,255,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    bctx.fillStyle = g;
    bctx.beginPath();
    bctx.arc(32, 32, 32, 0, Math.PI * 2);
    bctx.fill();
  }

  return { grainTiles, scanTile, bokeh };
}

/* ------------------------------------------------------------ scene draw */

function drawSky(ctx: CanvasRenderingContext2D, scene: Scene): void {
  const { palette: p, worldW, worldH } = scene;
  const g = ctx.createLinearGradient(0, 0, 0, worldH);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, worldW, worldH);
}

function glowCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.9,
): void {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 2.6);
  g.addColorStop(0, hexToRgba(color, alpha));
  g.addColorStop(0.35, hexToRgba(color, alpha * 0.4));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hexToRgba(color, Math.min(1, alpha + 0.05));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx: CanvasRenderingContext2D, scene: Scene, t: number, alpha: number): void {
  const { clouds, worldW, palette: p } = scene;
  ctx.save();
  for (const c of clouds) {
    const x = ((c.x + t * worldW * 0.012 * (0.4 + c.depth)) % (worldW * 1.3)) - worldW * 0.15;
    ctx.fillStyle = hexToRgba(p.particle, alpha * (0.25 + c.depth * 0.4));
    ctx.beginPath();
    ctx.ellipse(x, c.y, c.w * 0.5, c.w * 0.12, 0, 0, Math.PI * 2);
    ctx.ellipse(x + c.w * 0.3, c.y - c.w * 0.05, c.w * 0.3, c.w * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRidgeFill(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  points: number[],
  color: string,
  alpha: number,
): void {
  const { worldW, worldH } = scene;
  const steps = points.length - 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, points[0]);
  for (let i = 1; i <= steps; i += 1) {
    const x0 = ((i - 1) / steps) * worldW;
    const x1 = (i / steps) * worldW;
    ctx.quadraticCurveTo((x0 + x1) / 2, points[i - 1], x1, points[i]);
  }
  ctx.lineTo(worldW, worldH);
  ctx.lineTo(0, worldH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function parallax(ctx: CanvasRenderingContext2D, cam: CameraTransform, depth: number, fn: () => void): void {
  ctx.save();
  ctx.translate(-cam.tx * (1 - depth) * 0.5, -cam.ty * (1 - depth) * 0.5);
  fn();
  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  t: number,
  color: string,
  alpha: number,
): void {
  const { particles, worldW, worldH } = scene;
  ctx.save();
  ctx.fillStyle = color;
  for (const pt of particles) {
    const x = (pt.x + Math.sin(t * 0.6 + pt.phase) * worldW * 0.01) % worldW;
    const y = (pt.y - t * worldH * pt.speed + worldH) % worldH;
    ctx.globalAlpha = alpha * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + pt.phase)));
    ctx.beginPath();
    ctx.arc(x, y, pt.r * (0.6 + pt.depth * 0.7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBuildings(ctx: CanvasRenderingContext2D, scene: Scene, t: number, dim: boolean): void {
  const { buildings, worldH, horizon, palette: p } = scene;
  const baseY = horizon + worldH * 0.02;
  for (let bi = 0; bi < buildings.length; bi += 1) {
    const b = buildings[bi];
    const top = baseY - b.h;
    ctx.fillStyle = dim ? p.silhouetteFar : p.silhouetteNear;
    ctx.fillRect(b.x, top, b.w, b.h + worldH * 0.4);
    if (dim) continue;
    for (let wi = 0; wi < b.windows.length; wi += 1) {
      const win = b.windows[wi];
      if (!win.lit) continue;
      const flick = (Math.floor(t * 2.2) + bi * 7 + wi * 13) % 23 === 0;
      if (flick) continue;
      ctx.fillStyle = win.warm ? "rgba(255,214,140,0.85)" : hexToRgba(p.accent, 0.8);
      const ww = b.w * 0.07;
      const wh = worldH * 0.008;
      ctx.fillRect(b.x + win.wx * b.w - ww / 2, top + win.wy * b.h - wh / 2, ww, wh);
    }
  }
}

function drawStreetStreaks(ctx: CanvasRenderingContext2D, scene: Scene, t: number): void {
  const { worldW, horizon, palette: p } = scene;
  const y = horizon + worldH_(scene) * 0.1;
  for (let i = 0; i < 3; i += 1) {
    const dir = i % 2 === 0 ? 1 : -1;
    const speed = 0.16 + i * 0.07;
    const x = ((t * speed * dir + i * 0.37) % 1 + 1) % 1;
    const px = x * worldW * 1.2 - worldW * 0.1;
    const grad = ctx.createLinearGradient(px - worldW * 0.09, 0, px + worldW * 0.09, 0);
    const col = i === 1 ? p.glow : p.accent;
    grad.addColorStop(0, hexToRgba(col, 0));
    grad.addColorStop(0.5, hexToRgba(col, 0.75));
    grad.addColorStop(1, hexToRgba(col, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(px - worldW * 0.09, y + i * worldH_(scene) * 0.02, worldW * 0.18, worldH_(scene) * 0.006);
  }
}

function worldH_(scene: Scene): number {
  return scene.worldH;
}

function drawNeonCity(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, horizon, palette: p } = scene;
  glowCircle(ctx, worldW * 0.5, horizon, worldW * 0.16, p.glow, 0.5);
  drawClouds(ctx, scene, t, 0.35);
  parallax(ctx, cam, 0.2, () => drawBuildings(ctx, scene, t, true));
  drawStreetStreaks(ctx, scene, t);
  parallax(ctx, cam, 0.75, () => drawBuildings(ctx, scene, t, false));
  ctx.fillStyle = hexToRgba(p.silhouetteNear, 0.95);
  ctx.fillRect(0, horizon + worldH * 0.16, worldW, worldH);
  drawParticles(ctx, scene, t, p.particle, 0.4);
}

function drawCosmos(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, palette: p, stars } = scene;
  // Nebula clouds
  parallax(ctx, cam, 0.15, () => {
    const n1 = ctx.createRadialGradient(worldW * 0.3, worldH * 0.35, 0, worldW * 0.3, worldH * 0.35, worldW * 0.4);
    n1.addColorStop(0, hexToRgba(p.glow, 0.34));
    n1.addColorStop(1, hexToRgba(p.glow, 0));
    ctx.fillStyle = n1;
    ctx.fillRect(0, 0, worldW, worldH);
    const n2 = ctx.createRadialGradient(worldW * 0.75, worldH * 0.6, 0, worldW * 0.75, worldH * 0.6, worldW * 0.35);
    n2.addColorStop(0, hexToRgba(p.accent, 0.22));
    n2.addColorStop(1, hexToRgba(p.accent, 0));
    ctx.fillStyle = n2;
    ctx.fillRect(0, 0, worldW, worldH);
  });
  // Stars
  for (const s of stars) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2.6 + s.phase);
    ctx.fillStyle = hexToRgba(p.particle, 0.35 + tw * 0.6);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r * (0.8 + tw * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
  // Planet + ring
  const px = worldW * 0.72;
  const py = worldH * 0.3;
  const pr = worldW * 0.1;
  const pg = ctx.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.1, px, py, pr);
  pg.addColorStop(0, hexToRgba(p.accent, 0.95));
  pg.addColorStop(0.6, hexToRgba(p.glow, 0.9));
  pg.addColorStop(1, hexToRgba(p.silhouetteNear, 0.95));
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(p.particle, 0.55);
  ctx.lineWidth = pr * 0.1;
  ctx.beginPath();
  ctx.ellipse(px, py, pr * 1.7, pr * 0.4, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  // Shooting star
  const cycle = t % 7;
  if (cycle < 0.7) {
    const u = cycle / 0.7;
    const sx = worldW * (0.15 + u * 0.5);
    const sy = worldH * (0.1 + u * 0.3);
    const g = ctx.createLinearGradient(sx, sy, sx - worldW * 0.14, sy - worldH * 0.1);
    g.addColorStop(0, hexToRgba(p.particle, 0.95));
    g.addColorStop(1, hexToRgba(p.particle, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - worldW * 0.14, sy - worldH * 0.1);
    ctx.stroke();
  }
  drawParticles(ctx, scene, t, p.particle, 0.35);
}

function drawOcean(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, horizon, palette: p, ridges } = scene;
  glowCircle(ctx, worldW * 0.6, horizon - worldH * 0.06, worldW * 0.07, p.glow, 0.95);
  drawClouds(ctx, scene, t, 0.5);
  if (ridges[0]) parallax(ctx, cam, 0.25, () => drawRidgeFill(ctx, scene, ridges[0].points, p.silhouetteFar, 0.85));
  // Water
  const wg = ctx.createLinearGradient(0, horizon, 0, worldH);
  wg.addColorStop(0, hexToRgba(p.silhouetteFar, 0.95));
  wg.addColorStop(1, p.silhouetteNear);
  ctx.fillStyle = wg;
  ctx.fillRect(0, horizon, worldW, worldH - horizon);
  // Wave bands
  ctx.lineWidth = Math.max(1.5, worldH * 0.004);
  for (let i = 0; i < 9; i += 1) {
    const yBase = horizon + ((i + 1) / 10) * (worldH - horizon);
    const amp = worldH * 0.004 * (1 + i * 0.45);
    ctx.strokeStyle = hexToRgba(p.accent, 0.1 + i * 0.03);
    ctx.beginPath();
    for (let x = 0; x <= worldW; x += worldW * 0.04) {
      const y = yBase + Math.sin(x * 0.014 + t * (1.4 + i * 0.3) + i) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Sun glitter path
  const gg = ctx.createLinearGradient(0, horizon, 0, worldH * 0.95);
  gg.addColorStop(0, hexToRgba(p.glow, 0.4));
  gg.addColorStop(1, hexToRgba(p.glow, 0));
  ctx.fillStyle = gg;
  ctx.fillRect(worldW * 0.5 - worldW * 0.08, horizon, worldW * 0.16, worldH * 0.35);
  for (let i = 0; i < 26; i += 1) {
    const sx = worldW * 0.5 + (Math.sin(i * 12.9898) * 0.5 + 0.5 - 0.5) * worldW * 0.24;
    const sy = horizon + ((Math.sin(i * 78.233) * 0.5 + 0.5) * 0.9) * (worldH - horizon) * 0.6;
    const tw = 0.5 + 0.5 * Math.sin(t * 4 + i);
    ctx.fillStyle = hexToRgba(p.glow, 0.25 + tw * 0.5);
    ctx.fillRect(sx + Math.sin(t * 1.5 + i) * 6, sy, worldW * 0.012, 1.6);
  }
  drawParticles(ctx, scene, t, p.particle, 0.3);
}

function drawMountains(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, palette: p, ridges } = scene;
  glowCircle(ctx, worldW * 0.32, worldH * 0.3, worldW * 0.05, p.glow, 0.95);
  drawClouds(ctx, scene, t, 0.55);
  const alphas = [0.55, 0.8, 1];
  const colors = [p.silhouetteFar, p.silhouetteFar, p.silhouetteNear];
  ridges.forEach((r, i) => {
    parallax(ctx, cam, 0.2 + i * 0.35, () => {
      drawRidgeFill(ctx, scene, r.points, colors[i], alphas[i]);
      if (i < ridges.length - 1) {
        // mist band above this ridge
        const yMid = r.points[Math.floor(r.points.length / 2)];
        const g = ctx.createLinearGradient(0, yMid - worldH * 0.06, 0, yMid + worldH * 0.02);
        g.addColorStop(0, hexToRgba(p.particle, 0));
        g.addColorStop(1, hexToRgba(p.particle, 0.28));
        ctx.fillStyle = g;
        ctx.fillRect(0, yMid - worldH * 0.06, worldW, worldH * 0.08);
      }
    });
  });
  drawParticles(ctx, scene, t, p.particle, 0.35);
}

function drawForest(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, palette: p, ridges, trees } = scene;
  // God rays
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 4; i += 1) {
    const x = worldW * (0.2 + i * 0.2) + Math.sin(t * 0.3 + i) * worldW * 0.02;
    const g = ctx.createLinearGradient(x, 0, x + worldW * 0.1, worldH * 0.8);
    g.addColorStop(0, hexToRgba(p.glow, 0.22));
    g.addColorStop(1, hexToRgba(p.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - worldW * 0.015, 0);
    ctx.lineTo(x + worldW * 0.03, 0);
    ctx.lineTo(x + worldW * 0.13, worldH * 0.85);
    ctx.lineTo(x + worldW * 0.05, worldH * 0.85);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ridges.forEach((r, i) =>
    parallax(ctx, cam, 0.25 + i * 0.3, () =>
      drawRidgeFill(ctx, scene, r.points, i === ridges.length - 1 ? p.silhouetteNear : p.silhouetteFar, 0.6 + i * 0.2),
    ),
  );
  // Trunks + canopies
  parallax(ctx, cam, 0.85, () => {
    for (const tr of trees) {
      const alpha = 0.5 + tr.depth * 0.5;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tr.depth > 0.7 ? p.silhouetteNear : p.silhouetteFar;
      const baseY = scene.horizon + worldH * 0.22;
      ctx.fillRect(tr.x - tr.w * 0.14, baseY - tr.h, tr.w * 0.28, tr.h + worldH * 0.3);
      ctx.beginPath();
      ctx.arc(tr.x, baseY - tr.h, tr.w * 0.75, 0, Math.PI * 2);
      ctx.arc(tr.x - tr.w * 0.55, baseY - tr.h * 0.8, tr.w * 0.5, 0, Math.PI * 2);
      ctx.arc(tr.x + tr.w * 0.55, baseY - tr.h * 0.82, tr.w * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
  drawParticles(ctx, scene, t, p.particle, 0.7);
}

function drawDesert(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, palette: p, ridges } = scene;
  glowCircle(ctx, worldW * 0.68, worldH * 0.34, worldW * 0.075, p.glow, 1);
  drawClouds(ctx, scene, t, 0.3);
  const colors = [p.silhouetteFar, p.silhouetteFar, p.silhouetteNear];
  ridges.forEach((r, i) =>
    parallax(ctx, cam, 0.2 + i * 0.35, () => drawRidgeFill(ctx, scene, r.points, colors[i], 0.55 + i * 0.22)),
  );
  // Birds
  ctx.strokeStyle = hexToRgba(p.silhouetteNear, 0.8);
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const bx = worldW * (0.2 + i * 0.08) + ((t * worldW * 0.02 + i * 40) % (worldW * 0.5));
    const by = worldH * (0.24 + i * 0.05) + Math.sin(t * 2 + i) * 8;
    const flap = Math.sin(t * 7 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by - flap);
    ctx.quadraticCurveTo(bx, by + 4, bx + 9, by - flap);
    ctx.stroke();
  }
  drawParticles(ctx, scene, t, p.particle, 0.45);
}

function drawNoirRain(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, horizon, palette: p } = scene;
  parallax(ctx, cam, 0.3, () => drawBuildings(ctx, scene, t, true));
  // Flickering sign
  const flick = 0.55 + 0.45 * (Math.sin(t * 9) > -0.4 ? 1 : 0.25);
  glowCircle(ctx, worldW * 0.3, horizon - worldH * 0.14, worldW * 0.035, p.glow, flick);
  ctx.fillStyle = hexToRgba(p.accent, 0.85 * flick);
  ctx.fillRect(worldW * 0.27, horizon - worldH * 0.19, worldW * 0.06, worldH * 0.035);
  parallax(ctx, cam, 0.8, () => drawBuildings(ctx, scene, t, false));
  // Wet street
  const wg = ctx.createLinearGradient(0, horizon + worldH * 0.1, 0, worldH);
  wg.addColorStop(0, hexToRgba(p.silhouetteFar, 0.9));
  wg.addColorStop(1, p.silhouetteNear);
  ctx.fillStyle = wg;
  ctx.fillRect(0, horizon + worldH * 0.1, worldW, worldH);
  // Reflection of sign
  const rg = ctx.createLinearGradient(0, horizon + worldH * 0.1, 0, worldH * 0.92);
  rg.addColorStop(0, hexToRgba(p.glow, 0.3 * flick));
  rg.addColorStop(1, hexToRgba(p.glow, 0));
  ctx.fillStyle = rg;
  ctx.fillRect(worldW * 0.26, horizon + worldH * 0.1, worldW * 0.08, worldH * 0.3);
  // Rain
  ctx.strokeStyle = hexToRgba(p.particle, 0.32);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 110; i += 1) {
    const seedX = (i * 149.383) % 1;
    const x = (seedX * worldW + t * 60 * ((i % 5) + 1)) % worldW;
    const y = ((i * 61.13 + t * (900 + (i % 7) * 120)) % (worldH * 1.2)) - worldH * 0.1;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 16);
  }
  ctx.stroke();
  // Fog band
  const fg = ctx.createLinearGradient(0, horizon - worldH * 0.05, 0, horizon + worldH * 0.12);
  fg.addColorStop(0, hexToRgba(p.particle, 0));
  fg.addColorStop(0.5, hexToRgba(p.particle, 0.14));
  fg.addColorStop(1, hexToRgba(p.particle, 0));
  ctx.fillStyle = fg;
  ctx.fillRect(0, horizon - worldH * 0.05, worldW, worldH * 0.17);
}

function drawSynthwave(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, horizon, palette: p, ridges } = scene;
  // Retro sun with slots
  const sx = worldW * 0.5;
  const sy = horizon - worldH * 0.05;
  const sr = worldW * 0.13;
  const sg = ctx.createLinearGradient(0, sy - sr, 0, sy + sr);
  sg.addColorStop(0, hexToRgba(p.glow, 1));
  sg.addColorStop(1, hexToRgba(p.accent, 1));
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx, sy, sr, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = sg;
  ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  ctx.fillStyle = hexToRgba(p.skyTop, 0.85);
  for (let i = 0; i < 5; i += 1) {
    const y = sy - sr * 0.15 - i * sr * 0.2;
    ctx.fillRect(sx - sr, y, sr * 2, sr * 0.07 * (i + 1) * 0.5);
  }
  ctx.restore();
  glowCircle(ctx, sx, sy, sr * 0.9, p.glow, 0.35);
  // Silhouette mountains
  if (ridges[0]) drawRidgeFill(ctx, scene, ridges[0].points, p.silhouetteFar, 0.95);
  // Perspective grid
  ctx.strokeStyle = hexToRgba(p.accent, 0.75);
  ctx.lineWidth = 1.6;
  const gridTop = horizon;
  const gridBottom = worldH;
  const vanX = worldW * 0.5;
  for (let i = -14; i <= 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(vanX + i * worldW * 0.05, gridTop);
    ctx.lineTo(vanX + i * worldW * 0.22, gridBottom);
    ctx.stroke();
  }
  const rows = 12;
  for (let i = 0; i <= rows; i += 1) {
    const u = ((i / rows + (t * 0.12) % (1 / rows)) % 1);
    const y = gridTop + Math.pow(u, 2.1) * (gridBottom - gridTop);
    ctx.globalAlpha = 0.35 + u * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(worldW, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Horizon glow strip
  const hgs = ctx.createLinearGradient(0, horizon - 14, 0, horizon + 14);
  hgs.addColorStop(0, hexToRgba(p.glow, 0));
  hgs.addColorStop(0.5, hexToRgba(p.glow, 0.9));
  hgs.addColorStop(1, hexToRgba(p.glow, 0));
  ctx.fillStyle = hgs;
  ctx.fillRect(0, horizon - 14, worldW, 28);
  drawParticles(ctx, scene, t, p.particle, 0.4);
}

function drawStudioPortrait(ctx: CanvasRenderingContext2D, scene: Scene, t: number, cam: CameraTransform): void {
  drawSky(ctx, scene);
  const { worldW, worldH, palette: p } = scene;
  // Backdrop glow
  const bg = ctx.createRadialGradient(worldW * 0.5, worldH * 0.42, 0, worldW * 0.5, worldH * 0.42, worldW * 0.5);
  bg.addColorStop(0, hexToRgba(p.glow, 0.35));
  bg.addColorStop(1, hexToRgba(p.glow, 0));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, worldW, worldH);
  // Spotlight cone
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const cone = ctx.createLinearGradient(0, 0, 0, worldH * 0.85);
  cone.addColorStop(0, hexToRgba(p.glow, 0.3));
  cone.addColorStop(1, hexToRgba(p.glow, 0));
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(worldW * 0.38, 0);
  ctx.lineTo(worldW * 0.62, 0);
  ctx.lineTo(worldW * 0.86, worldH * 0.9);
  ctx.lineTo(worldW * 0.14, worldH * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Subject silhouette (bust)
  const cx = worldW * 0.5 + Math.sin(t * 0.5) * worldW * 0.006;
  const headR = worldH * 0.085;
  const headY = worldH * 0.4;
  ctx.fillStyle = p.silhouetteNear;
  ctx.beginPath();
  ctx.arc(cx, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - headR * 2.4, worldH * 0.95);
  ctx.quadraticCurveTo(cx - headR * 1.7, headY + headR * 1.25, cx, headY + headR * 1.15);
  ctx.quadraticCurveTo(cx + headR * 1.7, headY + headR * 1.25, cx + headR * 2.4, worldH * 0.95);
  ctx.closePath();
  ctx.fill();
  // Rim light
  ctx.strokeStyle = hexToRgba(p.accent, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, headY, headR, -Math.PI * 0.62, -Math.PI * 0.08);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + headR * 1.35, headY + headR * 1.5);
  ctx.quadraticCurveTo(cx + headR * 1.9, headY + headR * 2.6, cx + headR * 2.3, worldH * 0.92);
  ctx.stroke();
  // Floor
  const fl = ctx.createLinearGradient(0, worldH * 0.88, 0, worldH);
  fl.addColorStop(0, hexToRgba(p.silhouetteFar, 0));
  fl.addColorStop(1, hexToRgba(p.silhouetteNear, 0.95));
  ctx.fillStyle = fl;
  ctx.fillRect(0, worldH * 0.86, worldW, worldH * 0.14);
  drawParticles(ctx, scene, t, p.particle, 0.55);
}

function drawSceneContent(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  cam: CameraTransform,
  t: number,
): void {
  switch (scene.theme) {
    case "neon-city":
      drawNeonCity(ctx, scene, t, cam);
      break;
    case "cosmos":
      drawCosmos(ctx, scene, t, cam);
      break;
    case "ocean":
      drawOcean(ctx, scene, t, cam);
      break;
    case "mountains":
      drawMountains(ctx, scene, t, cam);
      break;
    case "forest":
      drawForest(ctx, scene, t, cam);
      break;
    case "desert":
      drawDesert(ctx, scene, t, cam);
      break;
    case "noir-rain":
      drawNoirRain(ctx, scene, t, cam);
      break;
    case "synthwave":
      drawSynthwave(ctx, scene, t, cam);
      break;
    case "studio":
      drawStudioPortrait(ctx, scene, t, cam);
      break;
  }
}

/* ------------------------------------------------------------- composite */

export interface FrameTarget {
  main: CanvasRenderingContext2D;
  scratch: CanvasRenderingContext2D;
  fx: FrameFx;
  width: number;
  height: number;
}

function drawOverlays(
  ctx: CanvasRenderingContext2D,
  grade: GradePlan,
  fx: FrameFx,
  w: number,
  h: number,
  t: number,
): void {
  for (const ov of grade.overlays) {
    ctx.globalCompositeOperation = ov.comp;
    ctx.globalAlpha = ov.alpha;
    ctx.fillStyle = ov.color;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  if (grade.scanlines) {
    const pat = ctx.createPattern(fx.scanTile, "repeat");
    if (pat) {
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }

  if (grade.tracking) {
    const bandY = (((t * 0.24) % 1.25) - 0.12) * h;
    const bh = h * 0.05;
    const g = ctx.createLinearGradient(0, bandY, 0, bandY + bh);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,0.10)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, bandY, w, bh);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, bandY + bh * 0.6, w, 2);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(0, bandY - 3, w, 1);
  }
}

function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number): void {
  const r = Math.hypot(w, h) * 0.62;
  const g = ctx.createRadialGradient(w / 2, h / 2, r * 0.42, w / 2, h / 2, r);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(0.68, `rgba(0,0,0,${(strength * 0.35).toFixed(3)})`);
  g.addColorStop(1, `rgba(0,0,0,${Math.min(0.92, strength).toFixed(3)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawGrain(
  ctx: CanvasRenderingContext2D,
  fx: FrameFx,
  w: number,
  h: number,
  amount: number,
  frame: number,
): void {
  if (amount <= 0) return;
  const tile = fx.grainTiles[frame % fx.grainTiles.length];
  const pat = ctx.createPattern(tile, "repeat");
  if (!pat) return;
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = amount;
  const ox = (frame * 37) % 160;
  const oy = (frame * 53) % 160;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w + 160, h + 160);
  ctx.restore();
}

function drawBokeh(
  ctx: CanvasRenderingContext2D,
  fx: FrameFx,
  w: number,
  h: number,
  t: number,
  aperture: string,
  frame: number,
): void {
  const f = parseFloat(aperture.replace("f/", "")) || 2.8;
  const strength = Math.max(0, (2.8 - f) / 2.8);
  if (strength <= 0.02) return;
  const count = Math.round(6 + strength * 12);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < count; i += 1) {
    const seedX = ((i * 97.13) % 1);
    const seedY = ((i * 57.77) % 1);
    const x = ((seedX + Math.sin(t * 0.35 + i) * 0.04) * 1.2 - 0.1) * w;
    const y = ((seedY + Math.cos(t * 0.28 + i * 1.7) * 0.05) * 1.2 - 0.1) * h;
    const size = (14 + ((i * 31) % 40)) * (0.6 + strength);
    ctx.globalAlpha = 0.05 + strength * 0.1 * (0.6 + 0.4 * Math.sin(t + i));
    ctx.drawImage(fx.bokeh, x - size / 2, y - size / 2, size, size);
  }
  ctx.restore();
  void frame;
}

/**
 * Draw one full frame: world pass into scratch, graded composite into main.
 * `t` ∈ [0,1] is clip progress; `absT` seconds drives continuous motion.
 */
export function drawFrame(
  target: FrameTarget,
  scene: Scene,
  cam: CameraTransform,
  grade: GradePlan,
  t: number,
  absT: number,
  frame: number,
  look: LookSettings,
): void {
  const { main, scratch, fx, width: w, height: h } = target;
  const s = scratch;

  // — world pass —
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalAlpha = 1;
  s.globalCompositeOperation = "source-over";
  s.filter = "none";
  s.fillStyle = "#000";
  s.fillRect(0, 0, w, h);

  const shakeX = cam.shake ? Math.sin(absT * 31.7 + cam.shake) * cam.shake * 0.6 : 0;
  const shakeY = cam.shake ? Math.cos(absT * 27.3 + cam.shake * 1.7) * cam.shake * 0.6 : 0;

  s.save();
  s.translate(w / 2 + cam.tx + shakeX, h / 2 + cam.ty + shakeY);
  s.rotate(cam.rot);
  s.scale(cam.s, cam.s);
  s.translate(-scene.worldW / 2, -scene.worldH / 2);
  drawSceneContent(s, scene, cam, absT);
  s.restore();

  // — composite pass —
  main.setTransform(1, 0, 0, 1, 0, 0);
  main.globalAlpha = 1;
  main.globalCompositeOperation = "source-over";
  main.filter = "none";
  main.fillStyle = "#000";
  main.fillRect(0, 0, w, h);

  // base (+ whip-pan smear)
  main.filter = grade.filter;
  if (cam.smear > 0.04) {
    const off = cam.smear * w * 0.05;
    main.globalAlpha = 0.4;
    main.drawImage(s.canvas, -off, 0);
    main.drawImage(s.canvas, off, 0);
    main.globalAlpha = 1;
  }
  main.drawImage(s.canvas, 0, 0);
  main.filter = "none";

  // bloom
  if (grade.bloom > 0.02) {
    main.save();
    main.globalCompositeOperation = "screen";
    main.globalAlpha = grade.bloom;
    main.filter = `blur(${grade.bloomBlur}px) brightness(1.3) saturate(1.15)`;
    main.drawImage(s.canvas, 0, 0);
    main.restore();
    main.filter = "none";
    main.globalAlpha = 1;
    main.globalCompositeOperation = "source-over";
  }

  drawOverlays(main, grade, fx, w, h, absT);
  drawBokeh(main, fx, w, h, absT, look.aperture, frame);
  drawVignette(main, w, h, grade.vignette + grade.vignetteBias);
  drawGrain(main, fx, w, h, grade.grain, frame);
}
