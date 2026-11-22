// Insta Gym logo, direction "Plate G" (picked by the owner): a weight plate shaped like a G,
// next to a wide INSTA GYM wordmark. Pure SVG, so it stays crisp at every size.
// The wordmark is set in the site's Archivo font (loaded in app/layout.tsx).

const RED = "#D7262E";
const INK = "#1A1D21";

/** The plate-G mark on its own (icons, avatars, small spaces). `tone="light"` for dark backgrounds. */
export function LogoMark({ className = "size-8", tone = "dark", title }: { className?: string; tone?: "dark" | "light"; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M50.4 13.6A26 26 0 1 0 57.9 34.3H44.5" fill="none" stroke={RED} strokeWidth="10.5" />
      <circle cx="32" cy="32" r="6.2" fill={tone === "light" ? "#FFFFFF" : INK} />
    </svg>
  );
}

/** Full logo: mark + wordmark. Size it with a height class (e.g. "h-8"); width follows. */
export function Logo({ className = "h-8 w-auto", tone = "dark", title = "Insta Gym" }: { className?: string; tone?: "dark" | "light"; title?: string }) {
  const ink = tone === "light" ? "#FFFFFF" : INK;
  return (
    // direction="ltr" keeps the wordmark to the right of the mark on Arabic (RTL) pages
    <svg viewBox="0 0 330 64" className={className} role="img" aria-label={title} direction="ltr" style={{ direction: "ltr" }}>
      <path d="M50.4 13.6A26 26 0 1 0 57.9 34.3H44.5" fill="none" stroke={RED} strokeWidth="10.5" />
      <circle cx="32" cy="32" r="6.2" fill={ink} />
      <text
        x="78"
        y="45.5"
        fontSize="35"
        fontWeight="800"
        letterSpacing="0.6"
        fill={ink}
        aria-hidden="true"
        style={{ fontFamily: "var(--font-archivo), Archivo, system-ui, sans-serif", fontStretch: "120%", fontVariationSettings: "'wdth' 120" }}
      >
        INSTA GYM
      </text>
    </svg>
  );
}
