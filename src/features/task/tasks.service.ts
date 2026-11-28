import type { TaskItem } from "@/features/task/types";
import { TASKS_MOCK } from "@/mock/tasks.mock";

/** Resolves with `value` after a delay. Rejects with the abort reason if cancelled. */
function mockResolve<T>(
  value: T,
  delayMs = 700,
  signal?: AbortSignal,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      window.clearTimeout(id);
      reject(signal?.reason);
    };
    const id = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(value);
    }, delayMs);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export const tasksService = {
  /** TODO: replace the body with a real request, e.g. fetch("/api/supplier/tasks", { signal }). */
  getTasks(signal?: AbortSignal): Promise<TaskItem[]> {
    return mockResolve(TASKS_MOCK, 700, signal);
  },
};
