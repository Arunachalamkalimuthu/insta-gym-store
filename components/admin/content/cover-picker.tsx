"use client";

import Image from "next/image";
import { useState } from "react";
import { DIET_COVERS, BLOG_COVERS } from "@/components/services/content/covers";

function Thumb({ src, selected, onPick }: { src: string; selected: boolean; onPick: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={src.split("/").pop()}
      onClick={onPick}
      className={`relative aspect-video overflow-hidden rounded-lg border bg-[#eef0f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plate-blue ${selected ? "border-plate-red ring-2 ring-plate-red" : "border-line hover:border-[#b9bfc7]"}`}
    >
      {!failed && <Image src={src} alt="" fill sizes="140px" className="object-cover" onError={() => setFailed(true)} />}
      {failed && <span className="absolute inset-0 grid place-items-center px-1 text-center text-[10px] text-steel">{src.split("/").pop()}</span>}
    </button>
  );
}

export function CoverPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Cover image" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {[...BLOG_COVERS, ...DIET_COVERS].map((src) => (
        <Thumb key={src} src={src} selected={value === src} onPick={() => onChange(src)} />
      ))}
    </div>
  );
}
