const STORAGE_KEY = "bakudieee_pookie_heist_v1";

export interface StoredGamePrefs {
  muted: boolean;
  bestScore: number;
  bestStars: number;
}

const DEFAULT_PREFS: StoredGamePrefs = {
  muted: false,
  bestScore: 0,
  bestStars: 0,
};

export function loadGamePrefs(): StoredGamePrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredGamePrefs>;
    return {
      muted: Boolean(parsed.muted),
      bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
      bestStars: typeof parsed.bestStars === "number" ? parsed.bestStars : 0,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveGamePrefs(prefs: StoredGamePrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy errors
  }
}
