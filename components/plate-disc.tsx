// A category drawn as a competition weight plate: coloured rim, rubber hub, steel sleeve,
// with the category name running around the rim like a plate's moulded lettering.
import type { PlateColor } from "@/lib/types";

export const plateFill: Record<PlateColor, string> = {
  red: "#d7262e",
  blue: "#1f4fbf",
  yellow: "#f2c230",
  green: "#1e9a55",
  white: "#f6f6f4",
  iron: "#2a2e33",
};

const plateInk: Record<PlateColor, string> = {
  red: "#ffffff",
  blue: "#ffffff",
  yellow: "#1a1d21",
  green: "#ffffff",
  white: "#1a1d21",
  iron: "#ffffff",
};

export function PlateDisc({
  plate,
  label,
  id,
  className,
}: {
  plate: PlateColor;
  label: string;
  id: string;
  className?: string;
}) {
  const pathId = `rim-${id}`;
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className} direction="ltr" style={{ direction: "ltr", fontFamily: "var(--font-archivo), sans-serif" }}>
      <defs>
        <path id={pathId} d="M26,100 a74,74 0 0,1 148,0" />
        {/* bottom arc runs left to right underneath, so the lettering reads upright */}
        <path id={`${pathId}-b`} d="M18,100 a82,82 0 0,0 164,0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill={plateFill[plate]} stroke="#1a1d21" strokeOpacity={plate === "white" ? 0.25 : 0} strokeWidth="2" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="2" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="#000" strokeOpacity="0.1" strokeWidth="1.5" />
      <text fontSize="15" fontWeight="700" fill={plateInk[plate]} style={{ letterSpacing: "0.14em" }}>
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {label.toUpperCase()}
        </textPath>
      </text>
      <text fontSize="11" fontWeight="600" fill={plateInk[plate]} opacity="0.7" style={{ letterSpacing: "0.2em" }}>
        <textPath href={`#${pathId}-b`} startOffset="50%" textAnchor="middle">
          INSTA GYM
        </textPath>
      </text>
      <circle cx="100" cy="100" r="40" fill="#1a1d21" />
      <circle cx="100" cy="100" r="26" fill="#c9ccd1" />
      <circle cx="100" cy="100" r="18" fill="#f3f4f1" />
    </svg>
  );
}
