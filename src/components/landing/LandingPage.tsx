import { Link } from "@tanstack/react-router";
import {
  Aperture,
  Bot,
  Check,
  Clapperboard,
  Download,
  Film,
  LayoutGrid,
  Sparkles,
  Video,
  Zap,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { LiveCanvas } from "@/components/landing/LiveCanvas";

const CAMERA_CHIPS = [
  "Dolly In",
  "360° Orbit",
  "Crash Zoom",
  "Whip Pan",
  "Handheld",
  "Crane Up",
  "Truck Left",
  "Dolly Zoom",
  "Push In",
  "Locked Off",
];

const FEATURES = [
  {
    icon: Video,
    title: "Camera Controls",
    body: "14 real camera moves — Dolly In se lekar Crash Zoom tak. Up to 3 moves ek shot me chain karo, wo order me play honge.",
    accent: "text-[var(--kr-violet-soft)]",
  },
  {
    icon: Aperture,
    title: "Director's Panel",
    body: "Genre, film era, lens (14–85mm), aperture, lighting aur color palette — Cinema Studio jaisa control, sab ek panel me.",
    accent: "text-[var(--kr-amber)]",
  },
  {
    icon: Zap,
    title: "KR Instant v2",
    body: "Browser me synthetic, procedural animation se WebM banta hai — yeh AI-generated video nahi hai.",
    accent: "text-[var(--kr-emerald)]",
  },
  {
    icon: Clapperboard,
    title: "Free GPU pipeline",
    body: "Colab notebook open-source diffusion use karta hai, lekin GPU path abhi untested hai; availability aur limits Google par depend karte hain.",
    accent: "text-[var(--kr-rose)]",
  },
  {
    icon: Bot,
    title: "MCP disabled",
    body: "MCP aur agent queue authentication aur authorization add hone tak disabled hain.",
    accent: "text-[#4ff0ff]",
  },
  {
    icon: LayoutGrid,
    title: "Gallery",
    body: "Har render auto-save, Colab se MP4 import, ek-click download. Sab kuch aapke device par.",
    accent: "text-[var(--kr-violet-soft)]",
  },
];

const SHOWCASE = [
  {
    label: "Neon City",
    move: "Crash Zoom",
    prompt: "A neon-drenched Tokyo alley at night, rain slicking the pavement, glowing signage",
    camera: ["crash_zoom"],
    look: { genre: "scifi", era: "cyberpunk", lighting: "neon_night" as const, paletteId: "cyber_neon" },
    seed: 41,
  },
  {
    label: "Open Ocean",
    move: "Dolly Out",
    prompt: "Vast ocean at golden hour, waves rolling to a black-sand beach, lighthouse on the cliff",
    camera: ["dolly_out"],
    look: { genre: "cinematic", era: "film70s" as const, lighting: "golden_hour" as const },
    seed: 12,
  },
  {
    label: "Deep Cosmos",
    move: "360° Orbit",
    prompt: "Vast space, a violet nebula, distant planet with rings, starlight everywhere",
    camera: ["orbit"],
    look: { genre: "scifi", era: "modern" as const, lighting: "moonlit" as const },
    seed: 77,
  },
];

function SectionHeading({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kr-violet-soft)]">{kicker}</p>
      <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">{title}</h2>
      {sub && <p className="mt-3 text-sm sm:text-base text-[var(--kr-muted)] leading-relaxed">{sub}</p>}
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen text-[var(--kr-ink)]">
      {/* ————— nav ————— */}
      <header className="sticky top-0 z-40 border-b border-[var(--kr-border)] bg-[rgba(11,14,20,0.8)] backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 h-14 flex items-center gap-6">
          <Logo size={26} />
          <nav className="hidden md:flex items-center gap-5 text-sm text-[var(--kr-muted)]">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#showcase" className="hover:text-white transition-colors">
              Showcase
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#mcp" className="hover:text-white transition-colors">
              MCP
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a
              href="/studio"
              className="text-sm text-[var(--kr-muted)] hover:text-white transition-colors hidden sm:block"
            >
              Studio
            </a>
            <Link
              to="/studio"
              className="kr-tap px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] text-white shadow-[0_8px_20px_-10px_rgba(139,92,246,0.9)]"
            >
              Open Studio
            </Link>
          </div>
        </div>
      </header>

      {/* ————— hero ————— */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 45% at 50% 0%, rgba(139,92,246,0.22), transparent 70%), radial-gradient(ellipse 40% 35% at 85% 20%, rgba(79,240,255,0.10), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-12 sm:pt-16 pb-10 text-center">
          <span className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border border-[rgba(167,139,250,0.4)] bg-[rgba(139,92,246,0.12)] text-[var(--kr-violet-soft)]">
            <Sparkles size={12} /> AI video studio · camera controls · sab free me XD
          </span>
          <h1 className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]">
            Direct the camera.
            <br />
            <span className="bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#4ff0ff] bg-clip-text text-transparent">
              Generate the movie.
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-lg text-[var(--kr-muted)] max-w-2xl mx-auto leading-relaxed">
            14 camera moves, poora Director's Panel, aur do free render engines — instant browser render +
            Colab notebook. Browser WebM synthetic hai; Colab GPU path abhi untested hai aur limits apply hain.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/studio"
              className="kr-tap px-7 py-3.5 rounded-xl text-base font-semibold bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] text-white shadow-[0_12px_30px_-12px_rgba(139,92,246,1)] flex items-center gap-2"
            >
              <Film size={17} /> Start creating — Free
            </Link>
            <a
              href="#mcp"
              className="kr-tap px-6 py-3.5 rounded-xl text-base font-medium border border-[var(--kr-border)] hover:border-[var(--kr-violet-soft)] transition-colors flex items-center gap-2"
            >
              <Bot size={16} /> Connect your agent
            </a>
          </div>

          {/* live demo */}
          <div className="mt-10 mx-auto max-w-4xl">
            <div className="kr-card rounded-2xl overflow-hidden shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]">
              <div className="px-4 py-2.5 flex items-center gap-2 border-b border-[var(--kr-border)] text-xs text-[var(--kr-muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--kr-rose)]" />
                <span className="w-2 h-2 rounded-full bg-[var(--kr-amber)]" />
                <span className="w-2 h-2 rounded-full bg-[var(--kr-emerald)]" />
                <span className="ml-2 font-mono truncate">
                  live · kr-instant-v2 · orbit + golden hour · 720p
                </span>
              </div>
              <LiveCanvas
                prompt="A neon-drenched Tokyo alley at night, rain slicking the pavement, glowing signage, lone figure with red umbrella"
                camera={["dolly_in", "orbit"]}
                look={{ genre: "cinematic", era: "film70s", lighting: "neon_night", paletteId: "theme" }}
                width={960}
                height={540}
                seed={41}
                className="block w-full h-auto"
              />
            </div>
            <p className="mt-2.5 text-xs text-[var(--kr-muted)]">
              ↑ Ye koi video nahi — real-time render hai, Studio me isi engine se aapki clip banegi
            </p>
          </div>
        </div>
      </section>

      {/* ————— camera chips marquee ————— */}
      <section className="border-y border-[var(--kr-border)] bg-[rgba(17,22,34,0.6)] py-4 overflow-hidden">
        <div className="flex gap-3 animate-[kr-marquee_28s_linear_infinite] whitespace-nowrap w-max">
          {[...CAMERA_CHIPS, ...CAMERA_CHIPS, ...CAMERA_CHIPS].map((c, i) => (
            <span
              key={`${c}-${i}`}
              className="px-4 py-1.5 rounded-full border border-[var(--kr-border)] text-xs font-medium text-[var(--kr-muted)] bg-[rgba(11,14,20,0.7)]"
            >
              🎥 {c}
            </span>
          ))}
        </div>
        <style>{`@keyframes kr-marquee { from { transform: translateX(0); } to { transform: translateX(-33.333%); } }
          @media (prefers-reduced-motion: reduce) { .animate-\\[kr-marquee_28s_linear_infinite\\] { animation: none !important; } }`}</style>
      </section>

      {/* ————— features ————— */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <SectionHeading
          kicker="Features"
          title="Ek studio, poora production pipeline"
          sub="Prompt se lekar final file tak — camera, grade, export, agents, sab kuch ek jagah."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="kr-card rounded-xl p-5 hover:translate-y-[-2px] transition-transform">
                <div className={`w-10 h-10 rounded-lg bg-[rgba(255,255,255,0.05)] flex items-center justify-center ${f.accent}`}>
                  <Icon size={19} />
                </div>
                <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--kr-muted)]">{f.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ————— showcase ————— */}
      <section id="showcase" className="border-t border-[var(--kr-border)] bg-[rgba(17,22,34,0.45)] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            kicker="Showcase"
            title="Engine khud bolta hai"
            sub="Har card live render hai — same engine, sirf prompt aur camera alag."
          />
          <div className="grid sm:grid-cols-3 gap-4">
            {SHOWCASE.map((card) => (
              <div key={card.label} className="kr-card rounded-xl overflow-hidden">
                <LiveCanvas
                  prompt={card.prompt}
                  camera={card.camera}
                  look={card.look}
                  width={480}
                  height={300}
                  seed={card.seed}
                  loopSec={8}
                  className="block w-full h-auto"
                />
                <div className="px-3.5 py-3 flex items-center justify-between text-xs">
                  <span className="font-medium">{card.label}</span>
                  <span className="text-[var(--kr-violet-soft)] font-mono">{card.move}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— how it works ————— */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <SectionHeading kicker="How it works" title="Teen step, bas" />
        <div className="grid sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {[
            { n: 1, t: "Prompt + Camera", d: "Scene likho, camera moves chain karo, Director's Panel se grade set karo." },
            { n: 2, t: "Generate", d: "Synthetic browser animation render karo, ya experimental Colab notebook try karo." },
            { n: 3, t: "Download", d: "Gallery se download karo; MCP abhi disabled hai." },
          ].map((s) => (
            <div key={s.n} className="kr-card rounded-xl p-5 text-center">
              <span className="w-9 h-9 mx-auto rounded-full bg-gradient-to-br from-[#7c3aed] to-[#4ff0ff] font-bold flex items-center justify-center text-sm">
                {s.n}
              </span>
              <h3 className="mt-3 text-sm font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-xs text-[var(--kr-muted)] leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ————— pricing ————— */}
      <section id="pricing" className="border-t border-[var(--kr-border)] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading kicker="Pricing" title="Free. Wahi. Poora." sub="Plan ek hi hai — aur wo zero hai." />
          <div className="max-w-md mx-auto kr-card rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[rgba(139,92,246,0.25)] blur-3xl" />
            <div className="relative">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">₹0</span>
                <span className="text-sm text-[var(--kr-muted)]">/ forever</span>
              </div>
              <p className="text-xs text-[var(--kr-muted)] mt-1">no signup · no credits · no watermark</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {[
                  "Unlimited instant renders (webm)",
                  "Saare 14 camera moves + Director's Panel",
                  "720p & 1080p, 4 aspect ratios",
                  "Experimental Colab notebook (untested)",
                  "MCP disabled pending authentication",
                  "Gallery + import + download",
                ].map((li) => (
                  <li key={li} className="flex items-start gap-2">
                    <Check size={15} className="text-[var(--kr-emerald)] mt-0.5 shrink-0" />
                    <span className="text-[var(--kr-muted)]">{li}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/studio"
                className="mt-6 kr-tap w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] text-white flex items-center justify-center gap-2"
              >
                <Download size={15} /> Studio kholo — abhi
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="mcp" className="border-t border-[var(--kr-border)] py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold">MCP temporarily disabled</h2>
          <p className="mt-3 text-sm text-[var(--kr-muted)]">Security ke liye MCP aur agent queue authentication aur authorization implement aur test hone tak disabled hain.</p>
        </div>
      </section>

      {/* ————— footer ————— */}
      <footer className="border-t border-[var(--kr-border)] py-8">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center gap-4 text-xs text-[var(--kr-muted)]">
          <span className="flex items-center gap-2">
            <LogoMark size={20} />
            <span className="font-semibold text-white">KathaRift</span>
          </span>
          <span className="sm:ml-auto text-center sm:text-right leading-relaxed">
            Independent demo inspired by modern AI video studios · not affiliated with Higgsfield AI.
            <br />
            Built with ❤️ in the browser — no servers were billed.
          </span>
        </div>
      </footer>
    </div>
  );
}
