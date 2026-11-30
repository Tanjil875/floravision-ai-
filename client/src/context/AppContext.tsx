import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AppConfig, PlantRecord, Profile } from "../types";
import { fetchConfig } from "../lib/api";
import {
  clearLocalData,
  hasSeeded,
  loadLibrary,
  loadProfile,
  markSeeded,
  persistLibrary,
  persistProfile,
} from "../lib/storage";
import { createSeedRecords, defaultProfile } from "../data/seed";
import { uid } from "../lib/utils";

export type ToastKind = "success" | "error" | "info";
export interface Toast {
  id: string;
  message: string;
  kind: ToastKind;
  action?: { label: string; onClick: () => void };
}

interface SaveResult {
  ok: boolean;
  duplicate?: PlantRecord;
  error?: string;
}

interface AppContextValue {
  ready: boolean;
  config: AppConfig | null;
  configError: string | null;
  library: PlantRecord[];
  profile: Profile;
  toasts: Toast[];
  addToast: (message: string, kind?: ToastKind, action?: Toast["action"]) => void;
  dismissToast: (id: string) => void;
  findSaved: (scientificName: string) => PlantRecord | undefined;
  addRecord: (record: Omit<PlantRecord, "id">) => SaveResult;
  updateRecord: (id: string, patch: Partial<PlantRecord>) => void;
  removeRecord: (id: string) => void;
  toggleFavourite: (id: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function initialiseLibrary(): PlantRecord[] {
  const stored = loadLibrary();
  if (stored) return stored;
  if (hasSeeded()) return [];
  const seeds = createSeedRecords();
  persistLibrary(seeds);
  markSeeded();
  return seeds;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState<PlantRecord[]>(initialiseLibrary);
  const [profile, setProfile] = useState<Profile>(() => loadProfile() || defaultProfile);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);
  const timers = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    let cancelled = false;
    fetchConfig()
      .then((value) => {
        if (!cancelled) setConfig(value);
      })
      .catch((error: Error) => {
        if (!cancelled) {
          setConfigError(error.message);
          setConfig({
            plantNet: false,
            googleMaps: false,
            googleMapsKey: null,
            plantNetProject: "all",
            mode: "demo",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (message: string, kind: ToastKind = "info", action?: Toast["action"]) => {
      const id = uid("toast");
      setToasts((current) => [...current.slice(-2), { id, message, kind, action }]);
      const timer = window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
        timers.current.delete(id);
      }, action ? 7000 : 4200);
      timers.current.set(id, timer);
    },
    []
  );

  const persist = useCallback(
    (records: PlantRecord[]) => {
      const result = persistLibrary(records);
      if (!result.ok) addToast(result.error || "Could not save your collection.", "error");
      return result.ok;
    },
    [addToast]
  );

  const findSaved = useCallback(
    (scientificName: string) =>
      library.find(
        (record) => record.scientificName.trim().toLowerCase() === scientificName.trim().toLowerCase()
      ),
    [library]
  );

  const addRecord = useCallback(
    (record: Omit<PlantRecord, "id">): SaveResult => {
      const duplicate = findSaved(record.scientificName);
      if (duplicate) {
        addToast(`${record.scientificName} is already in your herbarium.`, "info");
        return { ok: false, duplicate };
      }
      const next = [{ ...record, id: uid("plant") }, ...library];
      const saved = persist(next);
      if (!saved) return { ok: false, error: "Storage full" };
      setLibrary(next);
      addToast(`${record.commonName} saved to your herbarium.`, "success");
      return { ok: true };
    },
    [addToast, findSaved, library, persist]
  );

  const updateRecord = useCallback(
    (id: string, patch: Partial<PlantRecord>) => {
      const next = library.map((record) => (record.id === id ? { ...record, ...patch } : record));
      if (persist(next)) setLibrary(next);
    },
    [library, persist]
  );

  const removeRecord = useCallback(
    (id: string) => {
      const removed = library.find((record) => record.id === id);
      if (!removed) return;
      const next = library.filter((record) => record.id !== id);
      if (!persist(next)) return;
      setLibrary(next);
      addToast(`${removed.commonName} removed from your herbarium.`, "info", {
        label: "Undo",
        onClick: () => {
          const restored = [removed, ...next];
          if (persist(restored)) {
            setLibrary(restored);
            addToast(`${removed.commonName} restored.`, "success");
          }
        },
      });
    },
    [addToast, library, persist]
  );

  const toggleFavourite = useCallback(
    (id: string) => {
      const next = library.map((record) =>
        record.id === id ? { ...record, favourite: !record.favourite } : record
      );
      if (persist(next)) setLibrary(next);
    },
    [library, persist]
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      const next = { ...profile, ...patch };
      if (persistProfile(next)) {
        setProfile(next);
        addToast("Profile updated.", "success");
      } else {
        addToast("Could not save your profile in this browser.", "error");
      }
    },
    [addToast, profile]
  );

  const resetDemo = useCallback(() => {
    clearLocalData();
    const seeds = createSeedRecords();
    persistLibrary(seeds);
    markSeeded();
    setLibrary(seeds);
    setProfile(defaultProfile);
    persistProfile(defaultProfile);
    addToast("Demo data reset to the original sample collection.", "success");
  }, [addToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      config,
      configError,
      library,
      profile,
      toasts,
      addToast,
      dismissToast,
      findSaved,
      addRecord,
      updateRecord,
      removeRecord,
      toggleFavourite,
      updateProfile,
      resetDemo,
    }),
    [
      ready,
      config,
      configError,
      library,
      profile,
      toasts,
      addToast,
      dismissToast,
      findSaved,
      addRecord,
      updateRecord,
      removeRecord,
      toggleFavourite,
      updateProfile,
      resetDemo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside <AppProvider>");
  return context;
}
