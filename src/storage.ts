// Walk and story share preferences, but each has a separate save. Keep writes
// that didn't fit (or were denied) available when switching modes in this tab.
type SaveKey = "pinWalk" | "pin1" | "pinMode" | "pinSettings" | "pinLanguage";
const pending = new Map<SaveKey, string>();
let blocked = false;

export function load(key: SaveKey) {
  const unsaved = pending.get(key);
  if (unsaved !== undefined) return unsaved;
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    blocked = true;
    return "";
  }
}

export function store(key: SaveKey, value: string) {
  try {
    localStorage.setItem(key, value);
    pending.delete(key);
    blocked = false;
  } catch {
    pending.set(key, value);
  }
}

export const canSave = () => !blocked && !pending.size;
