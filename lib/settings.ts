// Learner settings in localStorage (`tlp:settings`). Every read and write is
// wrapped in try/catch: storage can be missing, full or blocked.

import { z } from "zod";

const STORAGE_KEY = "tlp:settings";
const CHANGE_EVENT = "tlp:settings-change";

/** "auto": images load by themselves. "tap": each image waits for "Xem ảnh" (data saving). */
export type ImageMode = "auto" | "tap";

const SettingsSchema = z.object({ images: z.enum(["auto", "tap"]).optional() });
type Settings = z.infer<typeof SettingsSchema>;

function readSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const result = SettingsSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : {};
  } catch {
    return {};
  }
}

/** True when the browser asks pages to save data (Chrome's "Lite mode" and similar). */
function browserSavesData(): boolean {
  try {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return connection?.saveData === true;
  } catch {
    return false;
  }
}

/** The learner's image mode. Without a choice, follows the browser's data-saving wish. */
export function imageMode(): ImageMode {
  return readSettings().images ?? (browserSavesData() ? "tap" : "auto");
}

export function setImageMode(mode: ImageMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readSettings(), images: mode }));
  } catch {
    // Storage unavailable: the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Call `onChange` when settings change, in this tab or another. Returns an unsubscribe function. */
export function subscribeSettings(onChange: () => void): () => void {
  const fromOtherTab = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", fromOtherTab);
  };
}
