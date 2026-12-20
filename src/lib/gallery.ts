/**
 * Gallery — IndexedDB-backed store for generated videos/stills.
 *
 * Blobs live in the browser (a 5s 720p clip is a few MB — localStorage would
 * choke), metadata rides alongside so the grid can render instantly.
 */

export interface GalleryItem {
  id: string;
  kind: "video" | "image";
  prompt: string;
  camera: string[];
  model: string;
  aspect: string;
  durationSec: number;
  theme: string;
  seed: number;
  createdAt: number;
  /** Server queue id when this item was rendered for an MCP agent. */
  generationId?: string;
  blob: Blob;
  thumb: Blob;
}

const DB_NAME = "katharift-gallery";
const DB_VERSION = 1;
const STORE = "items";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB unavailable"));
  });
  return dbPromise;
}

async function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Gallery transaction failed"));
  });
}

export async function putGalleryItem(item: GalleryItem): Promise<void> {
  await tx("readwrite", (store) => store.put(item) as IDBRequest<IDBValidKey>);
}

export async function getGalleryItem(id: string): Promise<GalleryItem | undefined> {
  return tx("readonly", (store) => store.get(id) as IDBRequest<GalleryItem | undefined>);
}

export async function listGalleryItems(): Promise<GalleryItem[]> {
  const all = await tx("readonly", (store) => store.getAll() as IDBRequest<GalleryItem[]>);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteGalleryItem(id: string): Promise<void> {
  await tx("readwrite", (store) => store.delete(id) as IDBRequest<undefined>);
}

/** Import an external file (e.g. a Colab MP4) into the gallery. */
export async function importGalleryFile(file: File, meta: Partial<GalleryItem>): Promise<GalleryItem> {
  const id = meta.id ?? `gen_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const item: GalleryItem = {
    id,
    kind: file.type.startsWith("video") ? "video" : "image",
    prompt: meta.prompt ?? "Imported clip",
    camera: meta.camera ?? [],
    model: meta.model ?? "kr-cinema-colab",
    aspect: meta.aspect ?? "9:16",
    durationSec: meta.durationSec ?? 5,
    theme: meta.theme ?? "imported",
    seed: meta.seed ?? 0,
    createdAt: Date.now(),
    generationId: meta.generationId,
    blob: file,
    thumb: meta.thumb ?? new Blob([], { type: "image/jpeg" }),
  };
  await putGalleryItem(item);
  return item;
}
