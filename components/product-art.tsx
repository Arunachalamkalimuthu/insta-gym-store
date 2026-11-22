// Illustrated packshots for the demo, so no real brand photography is needed.
// The client's product photos replace these before launch.
import Image from "next/image";
import type { ProductForm } from "@/lib/types";

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function isLight(hex: string): boolean {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

export function ProductArt({
  form,
  color,
  accent,
  brand,
  name,
  className,
  image,
  priority,
}: {
  image?: string; // real product photo; the drawing is only a fallback
  priority?: boolean;
  form: ProductForm;
  color: string;
  accent?: string; // flavour colour, used on the lid / stripe
  brand: string;
  name: string;
  className?: string;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={`${brand} ${name}`}
        width={900}
        height={900}
        sizes="(min-width: 1024px) 400px, 50vw"
        priority={priority}
        className={`${className ?? ""} object-contain mix-blend-multiply`}
      />
    );
  }
  const ink = isLight(color) ? "#1a1d21" : "#ffffff";
  const lid = accent ?? shade(color, -40);
  const words = name.split(" ");
  const line1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
  const line2 = words.slice(Math.ceil(words.length / 2)).join(" ");
  // shrink long names so they stay inside the label (condensed glyphs ≈ 0.42em wide)
  const fit = (text: string, max: number, width: number) => Math.min(max, width / (Math.max(text.length, 1) * 0.42));
  const tubSize = fit(line1.length > line2.length ? line1 : line2, 17, 108);
  const bottleSize = fit(line1.length > line2.length ? line1 : line2, 14, 88);
  const barSize = fit(name, 18, 140);
  const shakerSize = fit(line1.length > line2.length ? line1 : line2, 12, 60);

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={`${brand} ${name}`} className={className} direction="ltr" style={{ direction: "ltr", fontFamily: "var(--font-archivo), sans-serif" }}>
      <ellipse cx="100" cy="186" rx="62" ry="7" fill="#1a1d21" opacity="0.12" />
      {form === "tub" && (
        <g>
          <rect x="44" y="30" width="112" height="22" rx="6" fill={lid} />
          <rect x="44" y="46" width="112" height="6" fill="#000" opacity="0.12" />
          <path d="M40 54 h120 v118 a10 10 0 0 1 -10 10 h-100 a10 10 0 0 1 -10 -10 z" fill="#1a1d21" />
          <rect x="40" y="78" width="120" height="78" fill={color} />
          <rect x="40" y="78" width="12" height="78" fill="#fff" opacity="0.12" />
          <text x="100" y="96" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.8" style={{ letterSpacing: "0.08em" }}>
            {brand.toUpperCase()}
          </text>
          <text x="100" y="120" textAnchor="middle" fontSize={tubSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {line1}
          </text>
          <text x="100" y="140" textAnchor="middle" fontSize={tubSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {line2}
          </text>
          <rect x="40" y="156" width="120" height="4" fill={lid} />
        </g>
      )}
      {(form === "bottle" || form === "capsules") && (
        <g>
          <rect x="72" y="22" width="56" height="24" rx="4" fill={form === "capsules" ? "#1a1d21" : lid} />
          <path d="M66 46 h68 v8 q14 6 14 22 v96 a10 10 0 0 1 -10 10 h-76 a10 10 0 0 1 -10 -10 v-96 q0 -16 14 -22 z" fill={form === "capsules" ? "#f6f6f4" : "#1a1d21"} stroke="#1a1d21" strokeOpacity="0.15" />
          <rect x="52" y="88" width="96" height="70" fill={color} />
          <text x="100" y="104" textAnchor="middle" fontSize="8" fontWeight="600" fill={ink} opacity="0.8" style={{ letterSpacing: "0.08em" }}>
            {brand.toUpperCase()}
          </text>
          <text x="100" y="126" textAnchor="middle" fontSize={bottleSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {line1}
          </text>
          <text x="100" y="144" textAnchor="middle" fontSize={bottleSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {line2}
          </text>
        </g>
      )}
      {form === "bar" && (
        <g transform="rotate(-8 100 110)">
          <rect x="22" y="78" width="156" height="62" rx="4" fill={color} />
          <path d="M22 78 l-8 6 v50 l8 6 z M178 78 l8 6 v50 l-8 6 z" fill={shade(color, -30)} />
          <rect x="22" y="126" width="156" height="14" fill={lid} />
          <text x="100" y="98" textAnchor="middle" fontSize="8" fontWeight="600" fill={ink} opacity="0.8" style={{ letterSpacing: "0.08em" }}>
            {brand.toUpperCase()}
          </text>
          <text x="100" y="119" textAnchor="middle" fontSize={barSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {name}
          </text>
        </g>
      )}
      {form === "shaker" && (
        <g>
          <rect x="68" y="18" width="64" height="30" rx="6" fill="#1a1d21" />
          <rect x="92" y="10" width="16" height="12" rx="3" fill={lid} />
          <path d="M64 50 h72 l-6 124 a8 8 0 0 1 -8 8 h-44 a8 8 0 0 1 -8 -8 z" fill={color} />
          <path d="M70 50 h8 l-4 128 h-6 z" fill="#fff" opacity="0.15" />
          <text x="100" y="112" textAnchor="middle" fontSize={shakerSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {line1}
          </text>
          <text x="100" y="128" textAnchor="middle" fontSize={shakerSize} fontWeight="800" fill={ink} style={{ fontStretch: "75%" }}>
            {line2}
          </text>
        </g>
      )}
    </svg>
  );
}
