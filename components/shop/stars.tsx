// Rating stars: grey row underneath, amber row clipped to the rating on top.
function Row({ className, size }: { className: string; size: string }) {
  return (
    <span className={`flex ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={`${size} shrink-0`} fill="currentColor">
          <path d="m10 1.8 2.5 5.4 5.9.7-4.4 4 1.2 5.8L10 14.8 4.8 17.7 6 11.9 1.6 7.9l5.9-.7z" />
        </svg>
      ))}
    </span>
  );
}

export function Stars({ rating, count, className = "", size = "size-3.5" }: { rating: number; count?: number; className?: string; size?: string }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs text-steel ${className}`}>
      <span className="relative inline-flex" role="img" aria-label={`${rating.toFixed(1)} out of 5`} dir="ltr">
        <Row className="text-[#d5d8dc]" size={size} />
        <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${pct}%` }}>
          <Row className="text-amber" size={size} />
        </span>
      </span>
      {count !== undefined && <span className="tabular">({count})</span>}
    </span>
  );
}
