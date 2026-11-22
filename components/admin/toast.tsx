"use client";

import { useSyncExternalStore } from "react";

let message: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export function showToast(text: string) {
  message = text;
  listeners.forEach((l) => l());
  clearTimeout(timer);
  timer = setTimeout(() => {
    message = null;
    listeners.forEach((l) => l());
  }, 3200);
}

export function Toaster() {
  const text = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => message,
    () => null,
  );
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-4 left-1/2 z-50 -translate-x-1/2 print:hidden">
      {text && (
        <div className="flex items-center gap-2 rounded-lg bg-iron px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          <span className="size-2 rounded-full bg-plate-green" />
          {text}
        </div>
      )}
    </div>
  );
}
