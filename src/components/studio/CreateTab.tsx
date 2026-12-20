import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  Dices,
  ExternalLink,
  FileJson,
  Play,
  Sparkles,
  Square,
  Wand2,
} from "lucide-react";
import { putGalleryItem, type GalleryItem } from "@/lib/gallery";
import { withRenderLock } from "@/lib/render-mutex";
import {
  RANDOM_PROMPTS,
  renderVideo,
  stageLabel,
  type RenderRequest,
  type RenderStage,
} from "@/lib/renderer";
import { aspectRatio, MODELS, outputSize } from "@/lib/studio-spec";
import { currentParams, useStudio } from "@/lib/studio-store";
import { CameraPanel } from "./CameraPanel";
import { DirectorPanel } from "./DirectorPanel";

type Phase = "idle" | "rendering" | "done" | "colab" | "error";

interface ResultState {
  url: string;
  thumbUrl: string;
  kind: "video" | "image";
  theme: string;
  seed: number;
  prompt: string;
}

function buildRequest(params: ReturnType<typeof currentParams>): RenderRequest {
  const size = outputSize(params.aspect, params.resolution);
  return {
    prompt: params.prompt,
    camera: params.camera,
    durationSec: params.durationSec,
    width: size.width,
    height: size.height,
    genre: params.genre,
    era: params.era,
    lensMm: params.lensMm,
    aperture: params.aperture,
    lighting: params.lighting,
    palette: params.palette,
    seed: params.seed,
  };
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function CreateTab() {
  const s = useStudio();
  const patch = s.patch;

  const [phase, setPhase] = useState<Phase>("idle");
  const [stage, setStage] = useState<RenderStage>("parsing");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<ResultState | null>(null);
  const blobRef = useRef<Blob | null>(null);

  useEffect(() => () => {
    if (resultRef.current) URL.revokeObjectURL(resultRef.current.url);
  }, []);

  const modelInfo = MODELS.find((m) => m.id === s.model) ?? MODELS[0];
  const canGenerate = s.prompt.trim().length > 0 && phase !== "rendering";

  const generate = useCallback(async () => {
    if (!s.prompt.trim()) {
      setError("Pehle prompt likho — scene describe karo.");
      setPhase("error");
      return;
    }
    setError(null);
    setProgress(0);
    setElapsed(0);

    if (modelInfo.kind === "colab") {
      setPhase("colab");
      return;
    }

    const params = currentParams(useStudio.getState());
    const request = buildRequest(params);
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("rendering");
    setStage("parsing");

    const startedAt = performance.now();
    const timer = window.setInterval(() => setElapsed((performance.now() - startedAt) / 1000), 250);

    try {
      const res = await withRenderLock(() =>
        renderVideo({
          request,
          signal: controller.signal,
          onStage: (st, p) => {
            setStage(st);
            setProgress(p);
          },
          onCanvas: (canvas) => {
            const host = canvasHostRef.current;
            if (!host) return;
            host.innerHTML = "";
            canvas.className = "max-w-full max-h-full";
            canvas.style.objectFit = "contain";
            host.appendChild(canvas);
          },
        }),
      );

      const item: GalleryItem = {
        id: `gen_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        kind: "video",
        prompt: params.prompt,
        camera: params.camera,
        model: params.model,
        aspect: params.aspect,
        durationSec: params.durationSec,
        theme: res.theme,
        seed: res.seed,
        createdAt: Date.now(),
        blob: res.blob,
        thumb: res.thumb,
      };
      await putGalleryItem(item);
      blobRef.current = res.blob;

      const next: ResultState = {
        url: URL.createObjectURL(res.blob),
        thumbUrl: URL.createObjectURL(res.thumb),
        kind: "video",
        theme: res.theme,
        seed: res.seed,
        prompt: params.prompt,
      };
      if (resultRef.current) URL.revokeObjectURL(resultRef.current.url);
      resultRef.current = next;
      setResult(next);
      setProgress(1);
      setPhase("done");
    } catch (err) {
      if (controller.signal.aborted) {
        setPhase(resultRef.current ? "done" : "idle");
      } else {
        setError(err instanceof Error ? err.message : String(err));
        setPhase("error");
      }
    } finally {
      window.clearInterval(timer);
      abortRef.current = null;
      const host = canvasHostRef.current;
      if (host) host.innerHTML = "";
    }
  }, [s.prompt, modelInfo.kind]);

  const abort = () => abortRef.current?.abort();

  const downloadResult = () => {
    if (!blobRef.current || !result) return;
    const ext = result.kind === "video" ? "webm" : "jpg";
    const slug = result.prompt.slice(0, 32).replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "katharift";
    downloadBlob(blobRef.current, `katharift-${slug}-${result.seed}.${ext}`);
  };

  const reroll = () => {
    patch({ seed: Math.floor(Math.random() * 2 ** 31) });
    void generate();
  };

  const downloadJobJson = () => {
    const params = currentParams(useStudio.getState());
    const job = {
      schema: "katharift.job.v1",
      exported_at: new Date().toISOString(),
      kind: "video",
      params,
    };
    downloadBlob(new Blob([JSON.stringify(job, null, 2)], { type: "application/json" }), "katharift_job.json");
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] gap-4 items-start">
      {/* ————— controls ————— */}
      <div className="space-y-3 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:pr-1 lg:sticky lg:top-[4.5rem]">
        <section className="kr-card rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Wand2 size={15} className="text-[var(--kr-violet-soft)]" />
              Prompt
            </h3>
            <button
              type="button"
              onClick={() => patch({ prompt: randomFromBank() })}
              className="text-xs flex items-center gap-1 text-[var(--kr-muted)] hover:text-white transition-colors"
              title="Random cinematic prompt"
            >
              <Dices size={13} /> Surprise me
            </button>
          </div>
          <textarea
            value={s.prompt}
            onChange={(e) => patch({ prompt: e.target.value })}
            rows={4}
            maxLength={2000}
            placeholder="A neon-drenched Tokyo alley at night, rain slicking the pavement, a lone figure with a red umbrella…"
            className="kr-input w-full rounded-lg px-3 py-2.5 text-sm resize-y"
          />
          <div className="mt-1.5 flex justify-between text-[11px] text-[var(--kr-muted)]">
            <span>English me likho — jitna vivid, utna cinematic</span>
            <span>{s.prompt.length}/2000</span>
          </div>
        </section>

        <CameraPanel />
        <DirectorPanel />

        <section className="kr-card rounded-xl p-3.5">
          <h3 className="text-sm font-semibold mb-2">Model</h3>
          <div className="space-y-2">
            {MODELS.map((m) => {
              const active = s.model === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => patch({ model: m.id })}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all ${
                    active
                      ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.14)]"
                      : "border-[var(--kr-border)] hover:border-[rgba(167,139,250,0.4)]"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {m.label}
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        m.kind === "instant"
                          ? "bg-[rgba(52,211,153,0.18)] text-[var(--kr-emerald)]"
                          : "bg-[rgba(251,191,36,0.16)] text-[var(--kr-amber)]"
                      }`}
                    >
                      {m.badge}
                    </span>
                  </span>
                  <span className="block text-[11px] text-[var(--kr-muted)] mt-0.5 leading-snug">{m.hint}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="kr-card rounded-xl p-3.5 space-y-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[var(--kr-muted)] mb-1.5">Format</div>
            <div className="flex flex-wrap gap-1.5">
              {["9:16", "1:1", "4:5", "16:9"].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => patch({ aspect: a })}
                  className={`px-3 py-1.5 rounded-lg text-xs border font-mono ${
                    s.aspect === a
                      ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.2)] text-white"
                      : "border-[var(--kr-border)] text-[var(--kr-muted)] hover:text-white"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[var(--kr-muted)] mb-1.5">Duration</div>
              <div className="flex gap-1.5">
                {[3, 5, 8].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => patch({ durationSec: d })}
                    className={`flex-1 py-1.5 rounded-lg text-xs border ${
                      s.durationSec === d
                        ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.2)] text-white"
                        : "border-[var(--kr-border)] text-[var(--kr-muted)] hover:text-white"
                    }`}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[var(--kr-muted)] mb-1.5">Resolution</div>
              <div className="flex gap-1.5">
                {[720, 1080].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => patch({ resolution: r })}
                    className={`flex-1 py-1.5 rounded-lg text-xs border ${
                      s.resolution === r
                        ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.2)] text-white"
                        : "border-[var(--kr-border)] text-[var(--kr-muted)] hover:text-white"
                    }`}
                  >
                    {r}p
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--kr-muted)]">
            {aspectRatio(s.aspect).label} · {outputSize(s.aspect, s.resolution).width}×
            {outputSize(s.aspect, s.resolution).height} · {s.durationSec}s · free
          </p>
        </section>

        {phase === "rendering" ? (
          <button
            type="button"
            onClick={abort}
            className="kr-tap w-full py-3.5 rounded-xl font-semibold text-sm bg-[rgba(251,113,133,0.16)] border border-[var(--kr-rose)]/60 text-[var(--kr-rose)] flex items-center justify-center gap-2"
          >
            <Square size={14} /> Stop rendering
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void generate()}
            disabled={!canGenerate}
            className="kr-tap w-full py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] text-white shadow-[0_8px_24px_-10px_rgba(139,92,246,0.9)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Sparkles size={16} />
            {modelInfo.kind === "colab" ? "Prepare Colab job" : "Generate — Free"}
          </button>
        )}
      </div>

      {/* ————— preview ————— */}
      <div className="kr-card rounded-xl overflow-hidden lg:sticky lg:top-[4.5rem]">
        <div className="px-4 py-2.5 border-b border-[var(--kr-border)] flex items-center justify-between text-xs">
          <span className="text-[var(--kr-muted)] font-medium uppercase tracking-wider">Preview</span>
          <span className="text-[var(--kr-muted)] font-mono">
            {aspectRatio(s.aspect).label} · {s.durationSec}s · {s.resolution}p
          </span>
        </div>

        <div className="relative bg-black flex items-center justify-center min-h-[320px] sm:min-h-[420px] lg:min-h-[540px] max-h-[72vh] h-[52vh] sm:h-[56vh] lg:h-[64vh] overflow-hidden">
          {/*
            Dedicated empty mount point for the live render canvas. React must
            never render children here — the renderer appends/removes its own
            canvas node directly (manual DOM inside a React-managed subtree
            with children corrupts reconciliation).
          */}
          <div
            ref={canvasHostRef}
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
          />
          {phase === "idle" && !result && <IdleState />}
          {phase === "error" && error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
              <AlertTriangle size={28} className="text-[var(--kr-amber)]" />
              <p className="text-sm text-[var(--kr-muted)] max-w-sm">{error}</p>
              <button
                type="button"
                onClick={() => setPhase("idle")}
                className="text-xs px-3 py-1.5 rounded-lg border border-[var(--kr-border)]"
              >
                Dismiss
              </button>
            </div>
          )}
          {phase === "rendering" && (
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 to-transparent">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="w-2 h-2 rounded-full bg-[var(--kr-emerald)] animate-pulse" />
                  {stageLabel(stage)}
                </span>
                <span className="font-mono text-[var(--kr-muted)]">
                  {elapsed.toFixed(1)}s / {s.durationSec}s
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#7c3aed] to-[#4ff0ff] transition-[width] duration-200"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          )}
          {phase === "colab" && <ColabPanel onDownload={downloadJobJson} />}
          {phase === "done" && result && result.kind === "video" && (
            <video
              key={result.url}
              src={result.url}
              poster={result.thumbUrl}
              controls
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain absolute inset-0"
            />
          )}
        </div>

        {(phase === "done" || phase === "colab") && (
          <div className="px-4 py-3 border-t border-[var(--kr-border)] flex flex-wrap items-center gap-2 text-xs">
            {phase === "done" && result && (
              <>
                <span className="text-[var(--kr-muted)] mr-auto truncate max-w-[45%]" title={result.prompt}>
                  theme: <span className="text-white">{result.theme}</span> · seed {result.seed}
                </span>
                <button
                  type="button"
                  onClick={downloadResult}
                  className="kr-tap px-3 py-2 rounded-lg bg-[var(--kr-violet)] text-white font-medium flex items-center gap-1.5"
                >
                  <Download size={13} /> Download
                </button>
                <button
                  type="button"
                  onClick={reroll}
                  className="kr-tap px-3 py-2 rounded-lg border border-[var(--kr-border)] hover:border-[var(--kr-violet-soft)] flex items-center gap-1.5"
                >
                  <Play size={13} /> Re-roll
                </button>
              </>
            )}
            {phase === "colab" && (
              <>
                <span className="text-[var(--kr-muted)] mr-auto">
                  Experimental Colab mode — GPU path abhi untested hai
                </span>
                <button
                  type="button"
                  onClick={() => useStudio.getState().setTab("gpu")}
                  className="kr-tap px-3 py-2 rounded-lg bg-[var(--kr-violet)] text-white font-medium flex items-center gap-1.5"
                >
                  <ExternalLink size={13} /> Open GPU Cloud
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function IdleState() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center pointer-events-none">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#4ff0ff] opacity-25 blur-[2px]" />
      <p className="text-sm font-medium text-white/90">Prompt do, camera pick karo, Generate dabao</p>
      <p className="text-xs text-[var(--kr-muted)] max-w-xs">
        Browser me synthetic procedural WebM animation banegi — AI-generated video nahi.
      </p>
    </div>
  );
}

function ColabPanel({ onDownload }: { onDownload: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center bg-[rgba(11,14,20,0.88)]">
      <span className="text-[10px] font-bold px-2 py-1 rounded bg-[rgba(251,191,36,0.16)] text-[var(--kr-amber)]">
        FREE GPU
      </span>
      <p className="text-sm font-medium">KR Cinema ke liye Google Colab chalega</p>
      <ol className="text-xs text-[var(--kr-muted)] text-left list-decimal list-inside space-y-1">
        <li>Job JSON download karo</li>
        <li>Colab notebook try karo (untested; GPU availability limited)</li>
        <li>Rendered MP4 Gallery me import karo</li>
      </ol>
      <div className="flex gap-2 mt-1">
        <button
          type="button"
          onClick={onDownload}
          className="kr-tap px-3 py-2 rounded-lg bg-[var(--kr-violet)] text-white text-xs font-medium flex items-center gap-1.5"
        >
          <FileJson size={13} /> Job JSON
        </button>
        <button
          type="button"
          onClick={() => useStudio.getState().setTab("gpu")}
          className="kr-tap px-3 py-2 rounded-lg border border-[var(--kr-border)] text-xs flex items-center gap-1.5"
        >
          GPU Cloud steps →
        </button>
      </div>
    </div>
  );
}

function randomFromBank(): string {
  return RANDOM_PROMPTS[Math.floor(Math.random() * RANDOM_PROMPTS.length) % RANDOM_PROMPTS.length];
}
