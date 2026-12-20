/**
 * Studio state — one zustand store shared by every tab (Create settings are
 * also what the GPU Cloud tab exports and the MCP queue renders with).
 * Persisted to localStorage so a refresh never loses the draft.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_CAMERA_CHAIN, type GenerationParams } from "@/lib/studio-spec";

export type StudioTab = "create" | "gallery" | "gpu" | "connect";

interface StudioState {
  tab: StudioTab;
  prompt: string;
  camera: string[];
  model: string;
  aspect: string;
  durationSec: number;
  resolution: number;
  genre: string;
  era: string;
  lensMm: string;
  aperture: string;
  lighting: string;
  palette: string;
  seed?: number;

  setTab: (tab: StudioTab) => void;
  patch: (partial: Partial<StudioState>) => void;
  toggleCamera: (id: string) => void;
  clearCamera: () => void;
  randomizeSeed: () => void;
}

export const useStudio = create<StudioState>()(
  persist(
    (set, get) => ({
      tab: "create",
      prompt: "",
      camera: [],
      model: "kr-instant-v2",
      aspect: "9:16",
      durationSec: 5,
      resolution: 720,
      genre: "cinematic",
      era: "modern",
      lensMm: "35",
      aperture: "f/2.8",
      lighting: "golden_hour",
      palette: "theme",
      seed: undefined,

      setTab: (tab) => set({ tab }),
      patch: (partial) => set(partial),

      toggleCamera: (id) => {
        const current = get().camera;
        if (current.includes(id)) {
          set({ camera: current.filter((c) => c !== id) });
        } else if (current.length < MAX_CAMERA_CHAIN) {
          set({ camera: [...current, id] });
        } else {
          set({ camera: [...current.slice(1), id] });
        }
      },

      clearCamera: () => set({ camera: [] }),
      randomizeSeed: () => set({ seed: Math.floor(Math.random() * 2 ** 31) }),
    }),
    {
      name: "katharift.studio.v1",
      partialize: (s) => ({
        prompt: s.prompt,
        camera: s.camera,
        model: s.model,
        aspect: s.aspect,
        durationSec: s.durationSec,
        resolution: s.resolution,
        genre: s.genre,
        era: s.era,
        lensMm: s.lensMm,
        aperture: s.aperture,
        lighting: s.lighting,
        palette: s.palette,
        seed: s.seed,
      }),
    },
  ),
);

/** Current store snapshot as a render request payload. */
export function currentParams(s: StudioState): GenerationParams {
  return {
    prompt: s.prompt.trim(),
    camera: s.camera,
    model: s.model as GenerationParams["model"],
    aspect: s.aspect as GenerationParams["aspect"],
    durationSec: s.durationSec as GenerationParams["durationSec"],
    resolution: s.resolution as GenerationParams["resolution"],
    genre: s.genre,
    era: s.era,
    lensMm: s.lensMm as GenerationParams["lensMm"],
    aperture: s.aperture,
    lighting: s.lighting,
    palette: s.palette,
    seed: s.seed,
  };
}
