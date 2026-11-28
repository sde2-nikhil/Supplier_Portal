import { STORAGE_PREFIX } from "@/constants/storage.keys";

type Validator<T> = (value: unknown) => value is T;

const memory = new Map<string, string>();
const listeners = new Map<string, Set<() => void>>();
let availability: boolean | null = null;
let storageEventBound = false;

const fullKey = (key: string) => `${STORAGE_PREFIX}${key}`;

function notify(key: string): void {
  listeners.get(key)?.forEach((fn) => {
    try {
      fn();
    } catch {}
  });
}

function notifyAll(): void {
  listeners.forEach((_set, key) => notify(key));
}

function bindStorageEvent(): void {
  if (storageEventBound || typeof window === "undefined") return;
  storageEventBound = true;

  window.addEventListener("storage", (e: StorageEvent) => {
    if (e.key === null) {
      memory.clear();
      notifyAll();
      return;
    }

    if (!e.key.startsWith(STORAGE_PREFIX)) return;

    const key = e.key.slice(STORAGE_PREFIX.length);
    memory.delete(key);
    notify(key);
  });
}

function isAvailable(): boolean {
  if (availability !== null) return availability;
  try {
    const probekey = fullKey("__probe__");
    window.localStorage.setItem(probekey, "1");
    window.localStorage.removeItem(probekey);
    availability = true;
  } catch {
    availability = false;
  }

  return availability;
}

function getString(key: string): string | null {
  const fallback = memory.get(key);
  if (fallback !== undefined) return fallback;

  if (!isAvailable()) return null;
  try {
    return window.localStorage.getItem(fullKey(key));
  } catch {
    return null;
  }
}

function setString(key: string, value: string): boolean {
  let persisted = false;
  if (isAvailable()) {
    try {
      window.localStorage.setItem(fullKey(key), value);
      persisted = true;
    } catch {}
  }
  if (persisted) {
    memory.delete(key);
  } else {
    memory.set(key, value);
  }
  notify(key);
  return persisted;
}

function get<T>(key: string, fallback: T, validate?: Validator<T>): T {
  const raw = getString(key);
  if (raw === null) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): boolean {
  if (value === undefined) return remove(key);
  let serialized: string | undefined;
  try {
    serialized = JSON.stringify(value);
  } catch {
    return false;
  }
  if (typeof serialized !== "string") return false;
  return setString(key, serialized);
}

function remove(key: string): boolean {
  memory.delete(key);
  let ok = true;
  if (isAvailable()) {
    try {
      window.localStorage.removeItem(fullKey(key));
    } catch {
      ok = false;
    }
  }
  notify(key);
  return ok;
}

function has(key: string): boolean {
  return getString(key) !== null;
}

function keys(): string[] {
  const out = new Set<string>(memory.keys());
  if (isAvailable()) {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX))
          out.add(k.slice(STORAGE_PREFIX.length));
      }
    } catch {}
  }
  return [...out];
}

function clear(): void {
  const owned = keys();
  memory.clear();
  if (isAvailable()) {
    owned.forEach((k) => {
      try {
        window.localStorage.removeItem(fullKey(k));
      } catch {}
    });
  }
  notifyAll();
}

function subscribe(key: string, listener: () => void): () => void {
  bindStorageEvent();
  let set_ = listeners.get(key);
  if (!set_) {
    set_ = new Set();
    listeners.set(key, set_);
  }
  set_.add(listener);
  return () => {
    set_!.delete(listener);
    if (set_!.size === 0) listeners.delete(key);
  };
}

export const storageService = {
  isAvailable,
  getString,
  setString,
  get,
  set,
  remove,
  has,
  keys,
  clear,
  subscribe,
};
