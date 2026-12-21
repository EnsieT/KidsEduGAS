export type GalleryPaperType = 'blank' | 'grid' | 'sky' | 'ocean' | 'space';

export interface SavedArtwork {
  id: string;
  title: string;
  paper: GalleryPaperType;
  /** Transparent PNG containing only the drawing/stamps layer so re-opening keeps the eraser safe. */
  drawingDataUrl: string;
  /** Composited PNG (background + drawing) for crisp gallery thumbnails and one-tap downloads. */
  previewDataUrl: string;
  createdAt: number;
  updatedAt: number;
}

const DB_NAME = 'edufun_art_gallery';
const DB_VERSION = 1;
const STORE_NAME = 'artworks';
const MAX_ARTWORKS = 40;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open gallery database'));
  });
}

export async function listArtworks(): Promise<SavedArtwork[]> {
  try {
    const db = await openDb();
    return await new Promise<SavedArtwork[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedArtwork[]) ?? [];
        items.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read gallery'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveArtwork(artwork: SavedArtwork): Promise<SavedArtwork[]> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(artwork);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save artwork'));
    });

    // Keep storage healthy by trimming oldest entries past MAX_ARTWORKS
    const all = await listArtworks();
    if (all.length > MAX_ARTWORKS) {
      const toRemove = all.slice(MAX_ARTWORKS);
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        toRemove.forEach((item) => store.delete(item.id));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('Failed to trim old artworks'));
      });
      return all.slice(0, MAX_ARTWORKS);
    }
    return all;
  } finally {
    db.close();
  }
}

export async function deleteArtwork(id: string): Promise<SavedArtwork[]> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete artwork'));
    });
    return await listArtworks();
  } finally {
    db.close();
  }
}

export function createArtworkId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `art-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
