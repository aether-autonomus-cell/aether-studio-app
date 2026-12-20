import { Camera, RotateCcw } from "lucide-react";
import { CAMERA_MOVES, MAX_CAMERA_CHAIN } from "@/lib/studio-spec";
import { useStudio } from "@/lib/studio-store";

/** Camera Controls — Higgsfield's signature feature: pick up to 3 chained moves. */
export function CameraPanel() {
  const camera = useStudio((s) => s.camera);
  const toggleCamera = useStudio((s) => s.toggleCamera);
  const clearCamera = useStudio((s) => s.clearCamera);

  return (
    <section className="kr-card rounded-xl p-3.5">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Camera size={15} className="text-[var(--kr-violet-soft)]" />
          Camera Controls
          <span className="text-[10px] font-normal text-[var(--kr-muted)] border border-[var(--kr-border)] rounded px-1.5 py-px">
            {camera.length}/{MAX_CAMERA_CHAIN}
          </span>
        </h3>
        {camera.length > 0 && (
          <button
            type="button"
            onClick={clearCamera}
            className="text-xs text-[var(--kr-muted)] hover:text-white flex items-center gap-1 transition-colors"
          >
            <RotateCcw size={12} /> Reset
          </button>
        )}
      </div>
      <p className="text-[11px] text-[var(--kr-muted)] mb-2.5">
        Tap moves to chain them — they play in order. Tap again to remove.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-1.5">
        {CAMERA_MOVES.map((m) => {
          const order = camera.indexOf(m.id);
          const active = order >= 0;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => toggleCamera(m.id)}
              title={m.hint}
              className={`kr-tap relative text-left px-2.5 py-2 rounded-lg text-xs font-medium transition-all border ${
                active
                  ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.18)] text-white shadow-[0_0_14px_-6px_rgba(167,139,250,0.8)]"
                  : "border-[var(--kr-border)] bg-[rgba(11,14,20,0.5)] text-[var(--kr-muted)] hover:text-white hover:border-[rgba(167,139,250,0.4)]"
              }`}
            >
              {m.label}
              {active && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--kr-violet)] text-[10px] font-bold flex items-center justify-center text-white">
                  {order + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {camera.length > 0 && (
        <p className="mt-2 text-[11px] text-[var(--kr-violet-soft)] truncate">
          Sequence: {camera.map((id) => CAMERA_MOVES.find((m) => m.id === id)?.label ?? id).join(" → ")}
        </p>
      )}
    </section>
  );
}
