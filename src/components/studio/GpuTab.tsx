import { useMemo, useRef, useState } from "react";
import { Check, Cpu, Download, ExternalLink, FileJson, Upload } from "lucide-react";
import { importGalleryFile } from "@/lib/gallery";
import { currentParams, useStudio } from "@/lib/studio-store";
import { cameraMove } from "@/lib/studio-spec";
import type { AgentQueueState } from "@/lib/agent-queue";

const NOTEBOOK_URL = "/Katharift_Video_Colab.ipynb";

function download(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const STEPS: Array<{ n: number; title: string; body: string }> = [
  {
    n: 1,
    title: "Job JSON banao",
    body: "Create tab wala prompt + camera + director settings export ho jate hain ek chhote JSON me.",
  },
  {
    n: 2,
    title: "Colab notebook kholo",
    body: "Colab me GPU select karo. Free tier availability aur usage limits Google par depend karti hain.",
  },
  {
    n: 3,
    title: "Run karo",
    body: "Open-source Wan 2.1 model prompt aur camera phrases se clip banata hai; time aur memory GPU par depend karte hain.",
  },
  {
    n: 4,
    title: "MP4 wapas lao",
    body: "MP4 download karke Gallery me import karo.",
  },
];

export function GpuTab({ queue }: { queue: AgentQueueState }) {
  const s = useStudio();
  const fileRef = useRef<HTMLInputElement>(null);
  const [imported, setImported] = useState<string | null>(null);

  const job = useMemo(
    () => ({
      schema: "katharift.job.v1",
      exported_at: new Date().toISOString(),
      kind: "video",
      params: currentParams(useStudio.getState()),
      camera_phrases: s.camera.map((id) => cameraMove(id)?.phrase ?? id),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.camera, s.prompt, s.aspect, s.durationSec, s.resolution, s.genre, s.era, s.lensMm, s.aperture, s.lighting, s.palette, s.seed],
  );

  const exportJob = () => {
    download("katharift_job.json", new Blob([JSON.stringify(job, null, 2)], { type: "application/json" }));
  };

  const downloadNotebook = async () => {
    try {
      const res = await fetch(NOTEBOOK_URL);
      if (!res.ok) throw new Error(`Notebook download failed: ${res.status}`);
      const text = await res.text();
      download("Katharift_Video_Colab.ipynb", new Blob([text], { type: "application/json" }));
    } catch {
      window.open("https://colab.research.google.com/", "_blank", "noopener");
    }
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    await importGalleryFile(file, {
      prompt: job.params.prompt || `Colab render · ${file.name}`,
      camera: job.params.camera,
      model: "kr-cinema-colab",
      aspect: job.params.aspect,
      durationSec: job.params.durationSec,
    });
    setImported(file.name);
    if (fileRef.current) fileRef.current.value = "";
  };

  const existing = queue.waitingColab;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] gap-4 items-start">
      <div className="space-y-4">
        <section className="kr-card rounded-xl p-5">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Cpu size={17} className="text-[var(--kr-amber)]" />
            KR Cinema — free Colab GPU pipeline
          </h2>
          <p className="text-sm text-[var(--kr-muted)] mt-1.5 leading-relaxed">
            Experimental Colab GPU path abhi untested hai. Notebook open-source diffusion model chalane ke liye hai; Studio job export aur result import karta hai.
            Free GPU availability, runtime aur usage limits Google par depend karte hain.
          </p>

          <ol className="mt-4 space-y-3">
            {STEPS.map((step) => (
              <li key={step.n} className="flex gap-3">
                <span className="w-6 h-6 shrink-0 rounded-full bg-[rgba(139,92,246,0.2)] border border-[var(--kr-violet-soft)]/50 text-xs font-bold flex items-center justify-center">
                  {step.n}
                </span>
                <span>
                  <span className="text-sm font-medium block">{step.title}</span>
                  <span className="text-xs text-[var(--kr-muted)] leading-relaxed">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportJob}
              className="kr-tap px-4 py-2.5 rounded-lg bg-[var(--kr-violet)] text-white text-sm font-medium flex items-center gap-2"
            >
              <FileJson size={15} /> Download job JSON
            </button>
            <button
              type="button"
              onClick={() => void downloadNotebook()}
              className="kr-tap px-4 py-2.5 rounded-lg border border-[var(--kr-border)] hover:border-[var(--kr-violet-soft)] text-sm flex items-center gap-2"
            >
              <Download size={15} /> Notebook (.ipynb)
            </button>
            <a
              href="https://colab.research.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="kr-tap px-4 py-2.5 rounded-lg border border-[var(--kr-border)] hover:border-[var(--kr-violet-soft)] text-sm flex items-center gap-2"
            >
              <ExternalLink size={15} /> Open Colab
            </a>
            <input
              ref={fileRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => void onImport(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="kr-tap px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] text-black text-sm font-semibold flex items-center gap-2"
            >
              <Upload size={15} /> Import rendered MP4
            </button>
          </div>

          {imported && (
            <p className="mt-3 text-xs text-[var(--kr-emerald)] flex items-center gap-1.5">
              <Check size={13} /> "{imported}" Gallery me save ho gaya
            </p>
          )}
        </section>

        <section className="kr-card rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-2">Export preview — yahi JSON Colab me jayega</h3>
          <pre className="text-[11px] leading-relaxed text-[var(--kr-muted)] bg-[rgba(0,0,0,0.35)] rounded-lg p-3 overflow-x-auto max-h-56">
            {JSON.stringify(job, null, 2)}
          </pre>
        </section>
      </div>

      <div className="space-y-4 lg:sticky lg:top-[4.5rem]">
        <section className="kr-card rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Colab job status</h3>
          {existing.length === 0 ? (
            <p className="text-xs text-[var(--kr-muted)]">
              Agent queue disabled hai jab tak authentication aur authorization add nahi hote. Manual JSON export use karo.
            </p>
          ) : (
            <ul className="space-y-2">
              {existing.map((jobRow) => (
                <li key={jobRow.generationId} className="text-xs border border-[var(--kr-border)] rounded-lg p-2.5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[var(--kr-muted)]">{jobRow.generationId}</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[rgba(251,191,36,0.16)] text-[var(--kr-amber)]">
                      {jobRow.status.toUpperCase()}
                    </span>
                  </span>
                  <p className="mt-1 line-clamp-2 text-white/85">{jobRow.prompt}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="kr-card rounded-xl p-4 text-xs text-[var(--kr-muted)] space-y-2">
          <h3 className="text-sm font-semibold text-white">Kaun sa model?</h3>
          <p>
            <span className="text-[var(--kr-emerald)] font-semibold">KR Instant v2</span> — browser me hi
            synthetic procedural animation; AI-generated video nahi.
          </p>
          <p>
            <span className="text-[var(--kr-amber)] font-semibold">KR Cinema (Colab)</span> — asli diffusion
            experimental untested notebook, Colab GPU availability aur limits ke saath.
          </p>
        </section>
      </div>
    </div>
  );
}
