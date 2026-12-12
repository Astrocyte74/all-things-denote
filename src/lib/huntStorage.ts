import { toast } from 'sonner';

// A full or restricted browser may reject writes even after a successful read.
// Preserve the team's latest edits across in-app navigation in this tab.
const unsaved = new Map<string, string | null>();
let warned = false;

export function readHuntValue(key: string) {
  if (unsaved.has(key)) return unsaved.get(key);
  try { return localStorage.getItem(key); } catch { return null; }
}

export function writeHuntValue(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, value);
    if (!warned) {
      warned = true;
      queueMicrotask(() => toast.warning('This browser couldn’t save hunt progress. Keep this tab open. Reloading may lose your changes.', {
        position: 'top-center', duration: Infinity, closeButton: true,
      }));
    }
  }
}
