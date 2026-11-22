"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ProductArt } from "@/components/product-art";
import type { ProductForm } from "@/lib/types";
import { CheckIcon, ImageIcon, TrashIcon, UploadIcon } from "./icons";
import { btnSecondary, Panel } from "./ui";

const MAX_SIDE = 800;
const WARN_KB = 400;

async function resizeToDataUrl(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode"));
      el.src = url;
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#ffffff"; // JPEG has no transparency
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const dataUrlKb = (s: string) => Math.round(((s.length - s.indexOf(",") - 1) * 3) / 4 / 1024);
const altFromPath = (path: string) =>
  (path.split("/").pop() ?? "").replace(/\.[a-z]+$/i, "").replace(/-/g, " ");

export function PhotoPicker({
  image,
  onChange,
  library,
  form,
  color,
  brand,
  name,
}: {
  image?: string;
  onChange: (image: string | undefined) => void;
  library: string[];
  form: ProductForm;
  color: string;
  brand: string;
  name: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kb = image?.startsWith("data:") ? dataUrlKb(image) : 0;

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("That file is not an image. Choose a JPG, PNG or WebP photo.");
      return;
    }
    setBusy(true);
    try {
      onChange(await resizeToDataUrl(file));
    } catch {
      setError("We could not read that image. Try a different file.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Panel title="Product photo">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="mx-auto w-full max-w-60 shrink-0 sm:mx-0 sm:w-56">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-[#f6f7f9]">
            <ProductArt image={image} form={form} color={color} brand={brand} name={name || "Product name"} className="size-full" />
          </div>
          <p className="mt-2 text-center text-xs text-steel">{image ? "This photo shows in the shop and admin." : "No photo yet, so the illustration is shown."}</p>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-label="Upload photo file"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <button type="button" className={btnSecondary} disabled={busy} onClick={() => fileRef.current?.click()}>
              <UploadIcon /> {busy ? "Processing photo" : "Upload photo"}
            </button>
            {image && (
              <button type="button" className={btnSecondary} onClick={() => { onChange(undefined); setError(null); }}>
                <TrashIcon /> Remove photo
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-steel">Square photos on a white background look best. Large images are resized to 800 px automatically.</p>

          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-[#f0c4c6] bg-[#fff7f7] px-3 py-2 text-sm font-medium text-plate-red">
              {error}
            </p>
          )}
          {kb > WARN_KB && (
            <p role="status" className="mt-3 rounded-lg border border-[#f3d9a8] bg-[#fffaf0] px-3 py-2 text-sm text-[#7a4a00]">
              This photo is {kb} KB. Browser storage is limited in this demo, so saving may fail or other data may be lost. Use a smaller photo if you can.
            </p>
          )}

          {library.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium">
                <ImageIcon /> Choose from library
              </p>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {library.map((src) => {
                  const on = image === src;
                  return (
                    <li key={src}>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`Use photo ${altFromPath(src)}`}
                        onClick={() => { onChange(src); setError(null); }}
                        className={`relative block aspect-square w-full overflow-hidden rounded-lg border bg-[#f6f7f9] focus-visible:outline-2 focus-visible:outline-plate-blue ${
                          on ? "border-plate-red ring-2 ring-plate-red/30" : "border-line hover:border-[#b9bfc7]"
                        }`}
                      >
                        <Image src={src} alt="" width={160} height={160} className="size-full object-contain mix-blend-multiply" />
                        {on && (
                          <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-plate-red text-white">
                            <CheckIcon size={12} />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
