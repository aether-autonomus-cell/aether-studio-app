import { useState } from "react";
import { Bot, Clapperboard, Film, LayoutGrid, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useAgentQueue } from "@/lib/agent-queue";
import { useStudio, type StudioTab } from "@/lib/studio-store";
import { ConnectTab } from "./ConnectTab";
import { CreateTab } from "./CreateTab";
import { GalleryTab } from "./GalleryTab";
import { GpuTab } from "./GpuTab";

const TABS: Array<{ id: StudioTab; label: string; icon: typeof Film }> = [
  { id: "create", label: "Create", icon: Sparkles },
  { id: "gallery", label: "Gallery", icon: LayoutGrid },
  { id: "gpu", label: "GPU Cloud", icon: Clapperboard },
  { id: "connect", label: "Connect", icon: Bot },
];

export function StudioApp() {
  const tab = useStudio((s) => s.tab);
  const setTab = useStudio((s) => s.setTab);
  const queue = useAgentQueue();
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col text-[var(--kr-ink)]">
      <header className="sticky top-0 z-40 border-b border-[var(--kr-border)] bg-[rgba(11,14,20,0.82)] backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-4 h-14 flex items-center gap-3">
          <a href="/" className="hover:opacity-90 transition-opacity" aria-label="KathaRift home">
            <Logo size={26} />
          </a>

          <nav className="hidden sm:flex items-center gap-1 ml-4">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`kr-tap px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                    active
                      ? "bg-[var(--kr-surface-2)] text-white shadow-[inset_0_0_0_1px_rgba(167,139,250,0.35)]"
                      : "text-[var(--kr-muted)] hover:text-white hover:bg-[rgba(255,255,255,0.05)]"
                  }`}
                >
                  <Icon size={15} />
                  {t.label}
                  {t.id === "connect" && queue.waitingColab.length > 0 && (
                    <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-[var(--kr-amber)]" />
                  )}
                  {t.id === "gallery" && queue.rendering && (
                    <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-[var(--kr-emerald)] animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
                queue.rendering
                  ? "border-[var(--kr-emerald)]/50 text-[var(--kr-emerald)]"
                  : "border-[var(--kr-border)] text-[var(--kr-muted)]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  queue.rendering ? "bg-[var(--kr-emerald)] animate-pulse" : "bg-[var(--kr-emerald)]"
                }`}
              />
              {queue.rendering ? "Agent render running" : "Engine ready"}
            </span>
            <a
              href="/"
              className="hidden sm:inline-flex text-xs text-[var(--kr-muted)] hover:text-white transition-colors px-2 py-1"
            >
              ← Home
            </a>
            <button
              type="button"
              className="sm:hidden kr-tap px-3 py-1.5 rounded-lg text-sm border border-[var(--kr-border)]"
              onClick={() => setNavOpen((v) => !v)}
              aria-expanded={navOpen}
            >
              {TABS.find((t) => t.id === tab)?.label ?? "Menu"} ▾
            </button>
          </div>
        </div>

        {navOpen && (
          <div className="sm:hidden border-t border-[var(--kr-border)] px-3 py-2 grid grid-cols-2 gap-2 bg-[rgba(11,14,20,0.96)]">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setNavOpen(false);
                }}
                className={`kr-tap px-3 py-2 rounded-lg text-sm text-left ${
                  tab === t.id ? "bg-[var(--kr-surface-2)] text-white" : "text-[var(--kr-muted)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-3 sm:px-4 py-4">
        <aside className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100" role="status">
          Incomplete preview: browser WebM synthetic procedural animation hai, AI video nahi. Colab GPU path untested hai;
          MCP aur agent queue disabled hain. Automatic model fallback implement nahi hua — model manually select karein.
        </aside>
        {tab === "create" && <CreateTab />}
        {tab === "gallery" && <GalleryTab queue={queue} />}
        {tab === "gpu" && <GpuTab queue={queue} />}
        {tab === "connect" && <ConnectTab queue={queue} />}
      </main>

      <footer className="border-t border-[var(--kr-border)] py-4 text-center text-xs text-[var(--kr-muted)]">
        Katharift Studio · incomplete preview · synthetic browser render + untested Colab notebook
      </footer>
    </div>
  );
}
