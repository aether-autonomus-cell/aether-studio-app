import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Film, ImageIcon, Import, Trash2, X } from "lucide-react";
import { deleteGalleryItem, importGalleryFile, listGalleryItems, type GalleryItem } from "@/lib/gallery";
import { cameraMove } from "@/lib/studio-spec";
import type { AgentQueueState } from "@/lib/agent-queue";

function cameraLabels(camera: string[]): string[] {
  return camera.map((id) => cameraMove(id)?.label ?? id);
}

function itemThumbUrl(item: GalleryItem): string | null {
  if (item.thumb && item.thumb.size > 0) return URL.createObjectURL(item.thumb);
  return null;
}

export function GalleryTab({ queue }: { queue: AgentQueueState }) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    setItems(await listGalleryItems());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (queue.lastCompleted) void refresh();
  }, [queue.lastCompleted, refresh]);

  const openItem = (item: GalleryItem) => {
    setActive(item);
    setActiveUrl(URL.createObjectURL(item.blob));
  };

  const closeItem = () => {
    if (activeUrl) URL.revokeObjectURL(activeUrl);
    setActive(null);
    setActiveUrl(null);
  };

  const removeItem = async (item: GalleryItem) => {
    await deleteGalleryItem(item.id);
    if (active?.id === item.id) closeItem();
    await refresh();
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      await importGalleryFile(file, { prompt: `Imported · ${file.name}` });
      await refresh();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold">
          Gallery
          <span className="ml-2 text-xs font-normal text-[var(--kr-muted)]">{items.length} items</span>
        </h2>
        <div className="ml-auto flex items-center gap-2">
          {queue.rendering && (
            <span className="text-xs text-[var(--kr-emerald)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--kr-emerald)] animate-pulse" />
              Agent job rendering…
            </span>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="video/*,image/*"
            className="hidden"
            onChange={(e) => void onImport(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="kr-tap px-3.5 py-2 rounded-lg text-xs font-medium border border-[var(--kr-border)] hover:border-[var(--kr-violet-soft)] flex items-center gap-1.5 disabled:opacity-50"
          >
            <Import size={14} /> {busy ? "Importing…" : "Import file"}
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="kr-card rounded-xl p-10 text-center">
          <Film size={32} className="mx-auto text-[var(--kr-muted)] opacity-50 mb-3" />
          <p className="text-sm font-medium">Abhi kuch bhi render nahi hua</p>
          <p className="text-xs text-[var(--kr-muted)] mt-1">
            Create tab se pehli video banao, ya Colab se MP4 import karo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {items.map((item) => (
            <GalleryCard key={item.id} item={item} onOpen={() => openItem(item)} onDelete={() => void removeItem(item)} />
          ))}
        </div>
      )}

      {active && activeUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeItem}
          role="presentation"
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-xl bg-[var(--kr-bg-1)] border border-[var(--kr-border)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Gallery preview"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--kr-border)]">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{active.prompt}</p>
                <p className="text-[11px] text-[var(--kr-muted)]">
                  {active.aspect} · {active.durationSec}s · {active.model} · seed {active.seed}
                </p>
              </div>
              <a
                href={activeUrl}
                download={`katharift-${active.id}.${active.kind === "video" ? "webm" : "jpg"}`}
                className="kr-tap px-3 py-1.5 rounded-lg bg-[var(--kr-violet)] text-white text-xs flex items-center gap-1.5"
              >
                <Download size={13} /> Save
              </a>
              <button
                type="button"
                onClick={closeItem}
                className="kr-tap p-1.5 rounded-lg hover:bg-white/10"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center" style={{ maxHeight: "70vh" }}>
              {active.kind === "video" ? (
                <video src={activeUrl} controls autoPlay loop muted playsInline className="max-h-[70vh] w-auto" />
              ) : (
                <img src={activeUrl} alt={active.prompt} className="max-h-[70vh] w-auto" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GalleryCard({
  item,
  onOpen,
  onDelete,
}: {
  item: GalleryItem;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const thumb = useMemo(() => itemThumbUrl(item), [item]);
  useEffect(
    () => () => {
      if (thumb) URL.revokeObjectURL(thumb);
    },
    [thumb],
  );

  const labels = cameraLabels(item.camera);

  return (
    <div className="kr-card rounded-xl overflow-hidden group relative">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <div className="aspect-[4/5] bg-black relative">
          {thumb ? (
            <img src={thumb} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--kr-muted)]">
              {item.kind === "video" ? <Film size={22} /> : <ImageIcon size={22} />}
            </div>
          )}
          <span className="absolute top-2 left-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/70 text-white backdrop-blur">
            {item.kind === "video" ? `${item.durationSec}s` : "STILL"}
          </span>
          {labels.length > 0 && (
            <span className="absolute bottom-2 left-2 text-[9px] px-1.5 py-0.5 rounded bg-[var(--kr-violet)]/85 text-white backdrop-blur">
              {labels[0]}
              {labels.length > 1 ? ` +${labels.length - 1}` : ""}
            </span>
          )}
        </div>
        <div className="p-2.5">
          <p className="text-xs line-clamp-2 leading-snug text-white/90">{item.prompt}</p>
          <p className="text-[10px] text-[var(--kr-muted)] mt-1">
            {new Date(item.createdAt).toLocaleString()}
          </p>
        </div>
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete from gallery"
        className="absolute top-2 right-2 p-1.5 rounded-md bg-black/60 text-white/80 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-[var(--kr-rose)] transition-opacity"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
