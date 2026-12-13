// Todo:
// -> synchronize react state with versioned localStorage keys
//     -> lazily load initial snapshot once on mount
//     -> persist updates automatically

import { useCallback, useState } from "react";
import { readStoredJson, writeStoredJson } from "../lib/storage";

// --- Persistent State Hook ---

export function usePersistentState<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => readStoredJson(key, defaultValue));

  const updateValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
        writeStoredJson(key, next);
        return next;
      });
    },
    [key],
  );

  return [value, updateValue] as const;
}

// --- end of Persistent State Hook ---
