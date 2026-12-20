import { useState } from "react";
import { Aperture, ChevronDown, Clapperboard } from "lucide-react";
import { APERTURES, ERAS, GENRES, LENSES, LIGHTINGS, PALETTES } from "@/lib/studio-spec";
import { useStudio } from "@/lib/studio-store";

function ChipRow({
  label,
  options,
  value,
  onChange,
  allowCustom,
}: {
  label: string;
  options: ReadonlyArray<{ id: string; label: string; hint?: string }>;
  value: string;
  onChange: (id: string) => void;
  allowCustom?: boolean;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-[var(--kr-muted)] mb-1.5">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const active = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              title={o.hint}
              onClick={() => onChange(o.id)}
              className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                active
                  ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.2)] text-white"
                  : "border-[var(--kr-border)] text-[var(--kr-muted)] hover:text-white hover:border-[rgba(167,139,250,0.4)]"
              }`}
            >
              {o.label}
            </button>
          );
        })}
        {allowCustom && (
          <span className="px-2 py-1 text-[11px] text-[var(--kr-muted)] opacity-60">auto</span>
        )}
      </div>
    </div>
  );
}

/** Cinema Studio-style Director's Panel: genre, era, lens, aperture, light, palette. */
export function DirectorPanel() {
  const [open, setOpen] = useState(true);
  const s = useStudio();
  const patch = s.patch;

  return (
    <section className="kr-card rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-3 flex items-center justify-between text-sm font-semibold"
        aria-expanded={open}
      >
        <span className="flex items-center gap-1.5">
          <Clapperboard size={15} className="text-[var(--kr-violet-soft)]" />
          Director's Panel
          <span className="text-[10px] font-normal text-[var(--kr-muted)]">
            {GENRES.find((g) => g.id === s.genre)?.label} · {LENSES.find((l) => l.id === s.lensMm)?.label} ·{" "}
            {s.aperture}
          </span>
        </span>
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 space-y-4 border-t border-[var(--kr-border)] pt-3">
          <ChipRow label="Genre" options={GENRES} value={s.genre} onChange={(id) => patch({ genre: id })} />
          <ChipRow label="Era / Film stock" options={ERAS} value={s.era} onChange={(id) => patch({ era: id })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <ChipRow label="Lens" options={LENSES} value={s.lensMm} onChange={(id) => patch({ lensMm: id })} />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[var(--kr-muted)] mb-1.5 flex items-center gap-1">
                <Aperture size={11} /> Aperture
              </div>
              <div className="flex flex-wrap gap-1.5">
                {APERTURES.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => patch({ aperture: a })}
                    className={`px-2.5 py-1 rounded-full text-xs border transition-colors font-mono ${
                      s.aperture === a
                        ? "border-[var(--kr-violet-soft)] bg-[rgba(139,92,246,0.2)] text-white"
                        : "border-[var(--kr-border)] text-[var(--kr-muted)] hover:text-white"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <ChipRow
            label="Lighting"
            options={LIGHTINGS}
            value={s.lighting}
            onChange={(id) => patch({ lighting: id })}
          />
          <ChipRow
            label="Color palette"
            options={PALETTES}
            value={s.palette}
            onChange={(id) => patch({ palette: id })}
          />
        </div>
      )}
    </section>
  );
}
