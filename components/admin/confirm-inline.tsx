"use client";

import { useState } from "react";
import { btnDangerOutline, btnPrimary, btnSecondary } from "./ui";

/** Two-step action: first button reveals a message with confirm and cancel. No browser dialogs. */
export function ConfirmInline({
  label,
  message,
  confirmLabel,
  keepLabel = "Keep it",
  onConfirm,
  icon,
}: {
  label: string;
  message: string;
  confirmLabel: string;
  keepLabel?: string;
  onConfirm: () => void;
  icon?: React.ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={btnDangerOutline} onClick={() => setAsking(true)}>
        {icon}
        {label}
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-label={message} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#f0c4c6] bg-[#fff7f7] p-2">
      <span className="text-sm font-medium text-iron">{message}</span>
      <button
        type="button"
        className={btnPrimary}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className={btnSecondary} onClick={() => setAsking(false)}>
        {keepLabel}
      </button>
    </div>
  );
}
