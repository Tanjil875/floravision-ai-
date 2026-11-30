import type { PlantRecord, Profile } from "../types";

export const LIBRARY_KEY = "floravision.library.v1";
export const PROFILE_KEY = "floravision.profile.v1";
export const SEEDED_KEY = "floravision.seeded.v1";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadLibrary(): PlantRecord[] | null {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (record) => record && typeof record.id === "string" && typeof record.scientificName === "string"
    );
  } catch {
    return null;
  }
}

export function persistLibrary(records: PlantRecord[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(records));
    return { ok: true };
  } catch (error) {
    const quota =
      error instanceof DOMException &&
      (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return {
      ok: false,
      error: quota
        ? "This browser's storage is full. Remove a few saved specimens (or their photos) and try again."
        : "Your collection could not be saved in this browser.",
    };
  }
}

export function loadProfile(): Profile | null {
  const value = readJson<Profile | null>(PROFILE_KEY, null);
  if (!value || typeof value.name !== "string") return null;
  return value;
}

export function persistProfile(profile: Profile): boolean {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function hasSeeded(): boolean {
  try {
    return localStorage.getItem(SEEDED_KEY) === "1";
  } catch {
    return true;
  }
}

export function markSeeded(): void {
  try {
    localStorage.setItem(SEEDED_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function clearLocalData(): void {
  try {
    localStorage.removeItem(LIBRARY_KEY);
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(SEEDED_KEY);
  } catch {
    /* ignore */
  }
}
