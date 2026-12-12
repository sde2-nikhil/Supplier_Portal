import type { ReactNode } from "react";
import {
  TOAST_DURATIONS,
  TOAST_EXIT_MS,
  TOAST_MAX_DURATION,
  TOAST_MAX_TIMEOUT,
  TOAST_MAX_VISIBLE,
  TOAST_MIN_DURATION,
  TOAST_MS_PER_CHAR,
} from "@/constants/toast";
import type {
  Toast,
  ToastDismissReason,
  ToastOptions,
  ToastPauseReason,
  ToastPromiseMessages,
  ToastSnapshot,
  ToastUpdate,
  ToastVariant,
} from "@/context/toast/toast.types";

interface Timer {
  handle?: ReturnType<typeof setTimeout>;
  startedAt: number;
  remaining: number;
}

let snapshot: ToastSnapshot = { toasts: [], paused: false };
const listeners = new Set<() => void>();
const timers = new Map<string, Timer>();
const removals = new Map<string, ReturnType<typeof setTimeout>>();
const pauseReasons = new Set<ToastPauseReason>();
let seq = 0;

const emit = () => listeners.forEach((listener) => listener());

const setToasts = (toasts: readonly Toast[]) => {
  snapshot = { ...snapshot, toasts };
  emit();
};

const createId = () =>
  `toast-${Date.now().toString(36)}-${(seq++).toString(36)}`;

const textOf = (node: ReactNode): string =>
  typeof node === "string" || typeof node === "number" ? String(node) : "";

const isEmpty = (node: ReactNode) =>
  node === null ||
  node === undefined ||
  typeof node === "boolean" ||
  (typeof node === "string" && node.trim() === "");

const safely = (fn: () => void) => {
  try {
    fn();
  } catch (error) {
    console.error("[toast] callback failed", error);
  }
};

const resolveDuration = (
  variant: ToastVariant,
  title: ReactNode,
  description: ReactNode,
  duration?: number,
): number => {
  if (duration !== undefined && !Number.isNaN(duration)) {
    return duration <= 0 || duration > TOAST_MAX_TIMEOUT ? Infinity : duration;
  }

  const base = TOAST_DURATIONS[variant];
  if (!Number.isFinite(base)) return base;

  const chars = textOf(title).length + textOf(description).length;
  const reading = 1500 + chars * TOAST_MS_PER_CHAR;
  return Math.min(
    TOAST_MAX_DURATION,
    Math.max(TOAST_MIN_DURATION, base, reading),
  );
};

const dedupeKey = (
  variant: ToastVariant,
  title: ReactNode,
  description: ReactNode,
  hasAction: boolean,
): string | null => {
  if (hasAction || !textOf(title)) return null;
  if (!isEmpty(description) && !textOf(description)) return null;
  return `${variant}\u0000${textOf(title)}\u0000${textOf(description)}`;
};

const keyOf = (toast: Toast) =>
  dedupeKey(
    toast.variant,
    toast.title,
    toast.description,
    Boolean(toast.action),
  );

const clearTimer = (id: string) => {
  const timer = timers.get(id);
  if (timer?.handle !== undefined) clearTimeout(timer.handle);
  timers.delete(id);
};

const runTimer = (id: string, timer: Timer) => {
  timer.startedAt = Date.now();
  timer.handle = setTimeout(() => dismiss(id, "auto"), timer.remaining);
};

const startTimer = (toast: Toast) => {
  clearTimer(toast.id);
  if (!Number.isFinite(toast.duration)) return;

  const timer: Timer = { startedAt: Date.now(), remaining: toast.duration };
  timers.set(toast.id, timer);
  if (pauseReasons.size === 0) runTimer(toast.id, timer);
};

const pauseTimers = () => {
  const now = Date.now();
  timers.forEach((timer) => {
    if (timer.handle === undefined) return;
    clearTimeout(timer.handle);
    timer.handle = undefined;
    timer.remaining = Math.max(0, timer.remaining - (now - timer.startedAt));
  });
};

const resumeTimers = () => {
  timers.forEach((timer, id) => {
    if (timer.handle === undefined) runTimer(id, timer);
  });
};

const setPaused = (reason: ToastPauseReason, paused: boolean) => {
  const before = pauseReasons.size > 0;
  if (paused) pauseReasons.add(reason);
  else pauseReasons.delete(reason);
  const after = pauseReasons.size > 0;
  if (before === after) return;

  if (after) pauseTimers();
  else resumeTimers();

  snapshot = { ...snapshot, paused: after };
  emit();
};

const remove = (id: string) => {
  const removal = removals.get(id);
  if (removal !== undefined) clearTimeout(removal);
  removals.delete(id);
  clearTimer(id);

  const next = snapshot.toasts.filter((toast) => toast.id !== id);
  if (next.length === snapshot.toasts.length) return;

  if (next.length === 0) {
    (["hover", "focus", "drag"] as const).forEach((r) =>
      pauseReasons.delete(r),
    );
    snapshot = { ...snapshot, paused: pauseReasons.size > 0 };
  }
  setToasts(next);
};

function dismiss(id?: string, reason: ToastDismissReason = "programmatic") {
  const targets = snapshot.toasts.filter(
    (toast) => toast.state === "open" && (id === undefined || toast.id === id),
  );
  if (targets.length === 0) return;

  const ids = new Set(targets.map((toast) => toast.id));
  targets.forEach((toast) => {
    clearTimer(toast.id);
    removals.set(
      toast.id,
      setTimeout(() => remove(toast.id), TOAST_EXIT_MS),
    );
  });

  setToasts(
    snapshot.toasts.map((toast) =>
      ids.has(toast.id) ? { ...toast, state: "closing" } : toast,
    ),
  );

  targets.forEach((toast) => {
    if (toast.onDismiss) safely(() => toast.onDismiss?.(toast, reason));
  });
}

const enforceLimit = () => {
  const open = snapshot.toasts.filter((toast) => toast.state === "open");
  let overflow = open.length - TOAST_MAX_VISIBLE;
  if (overflow <= 0) return;

  const oldestFirst = [...open].reverse();
  const candidates = [
    ...oldestFirst.filter((toast) => toast.variant !== "loading"),
    ...oldestFirst.filter((toast) => toast.variant === "loading"),
  ];
  for (const toast of candidates) {
    if (overflow-- <= 0) break;
    dismiss(toast.id, "overflow");
  }
};

const replace = (
  current: Toast,
  variant: ToastVariant,
  title: ReactNode,
  options: ToastOptions,
) => {
  const description =
    "description" in options ? options.description : current.description;
  const next: Toast = {
    ...current,
    variant,
    title,
    description,
    duration: resolveDuration(variant, title, description, options.duration),
    dismissible: options.dismissible ?? current.dismissible,
    action: "action" in options ? options.action : current.action,
    icon: "icon" in options ? options.icon : current.icon,
    onDismiss: options.onDismiss ?? current.onDismiss,
    count: 1,
    version: current.version + 1,
  };
  setToasts(
    snapshot.toasts.map((toast) => (toast.id === current.id ? next : toast)),
  );
  startTimer(next);
  return next.id;
};

const add = (
  variant: ToastVariant,
  title: ReactNode,
  options: ToastOptions = {},
): string => {
  const { id: requestedId, description } = options;
  if (isEmpty(title) && isEmpty(description)) return "";

  if (requestedId) {
    const existing = snapshot.toasts.find((toast) => toast.id === requestedId);
    if (existing?.state === "open")
      return replace(existing, variant, title, options);
    if (existing) remove(existing.id);
  } else {
    const key = dedupeKey(variant, title, description, Boolean(options.action));
    const duplicate =
      key &&
      snapshot.toasts.find(
        (toast) => toast.state === "open" && keyOf(toast) === key,
      );
    if (duplicate) {
      const refreshed: Toast = {
        ...duplicate,
        count: duplicate.count + 1,
        version: duplicate.version + 1,
      };
      setToasts(
        snapshot.toasts.map((toast) =>
          toast.id === duplicate.id ? refreshed : toast,
        ),
      );
      startTimer(refreshed);
      return refreshed.id;
    }
  }

  const toast: Toast = {
    id: requestedId ?? createId(),
    variant,
    title,
    description,
    duration: resolveDuration(variant, title, description, options.duration),
    dismissible: options.dismissible ?? true,
    action: options.action,
    icon: options.icon,
    onDismiss: options.onDismiss,
    count: 1,
    version: 0,
    state: "open",
  };

  setToasts([toast, ...snapshot.toasts]);
  startTimer(toast);
  enforceLimit();
  return toast.id;
};

const update = (id: string, changes: ToastUpdate): void => {
  const current = snapshot.toasts.find(
    (toast) => toast.id === id && toast.state === "open",
  );
  if (!current) return;
  const {
    variant = current.variant,
    title = current.title,
    ...options
  } = changes;
  replace(current, variant, title, options);
};

const isAbortError = (error: unknown) =>
  error instanceof DOMException
    ? error.name === "AbortError"
    : typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "AbortError";

export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === "string" && error.trim()) return error;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    error.message.trim()
  ) {
    return error.message;
  }
  return fallback;
};

const promise = <T>(
  input: Promise<T> | (() => Promise<T>),
  messages: ToastPromiseMessages<T>,
  options: Omit<ToastOptions, "duration"> & { duration?: number } = {},
): Promise<T> => {
  const id = add("loading", messages.loading, {
    ...options,
    duration: Infinity,
  });
  const task =
    typeof input === "function"
      ? new Promise<T>((resolve) => resolve(input()))
      : input;

  task.then(
    (data) => {
      const title =
        typeof messages.success === "function"
          ? messages.success(data)
          : messages.success;
      add("success", title, { ...options, id });
    },
    (error: unknown) => {
      if (isAbortError(error)) {
        dismiss(id);
        return;
      }
      const title =
        typeof messages.error === "function"
          ? messages.error(error)
          : messages.error;
      add("error", title, { ...options, id });
    },
  );

  return task;
};

const fromError = (
  error: unknown,
  fallback: string,
  options?: ToastOptions,
): string | null =>
  isAbortError(error)
    ? null
    : add("error", getErrorMessage(error, fallback), options);

type ToastFn = (title: ReactNode, options?: ToastOptions) => string;
const variantFn =
  (variant: ToastVariant): ToastFn =>
  (title, options) =>
    add(variant, title, options);

export const toast = Object.assign(variantFn("neutral"), {
  success: variantFn("success"),
  error: variantFn("error"),
  danger: variantFn("danger"),
  warning: variantFn("warning"),
  caution: variantFn("caution"),
  info: variantFn("info"),
  attention: variantFn("attention"),
  loading: (title: ReactNode, options?: ToastOptions) =>
    add("loading", title, { duration: Infinity, ...options }),
  custom: (variant: ToastVariant, title: ReactNode, options?: ToastOptions) =>
    add(variant, title, options),
  promise,
  fromError,
  update,
  dismiss: (id?: string) => dismiss(id),
  clear: () => dismiss(),
});

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => snapshot,
  setPaused,
  dismiss,
};
