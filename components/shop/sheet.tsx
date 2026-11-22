"use client";

// Accessible slide-in panel: Esc closes, focus moves in and is restored, Tab is trapped.
// Always mounted (so slide transitions work); `inert` while closed.
import { useEffect, useRef, type ReactNode } from "react";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

const sideCls = {
  end: "inset-y-0 end-0 w-full max-w-md ltr:translate-x-full rtl:-translate-x-full",
  start: "inset-y-0 start-0 w-full max-w-xs ltr:-translate-x-full rtl:translate-x-full",
  bottom: "inset-x-0 bottom-0 max-h-[85dvh] translate-y-full rounded-t-xl",
} as const;

export function Sheet({
  open,
  onClose,
  label,
  side = "end",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: keyof typeof sideCls;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = ref.current;
    const first = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} inert={!open} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-iron/55 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`absolute flex flex-col bg-white shadow-xl transition-transform duration-200 ${sideCls[side]} ${open ? "!translate-x-0 !translate-y-0" : ""}`}
      >
        {children}
      </div>
    </div>
  );
}
