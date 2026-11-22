// Payment methods as plain text badges (no brand artwork in the demo).
const METHODS = ["Visa", "Mastercard", "Apple Pay", "Tabby", "Cash"];

export function PaymentBadges({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const cls = dark ? "border-white/25 bg-white/10 text-white" : "border-line bg-white text-iron";
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} lang="en" dir="ltr">
      {METHODS.map((m) => (
        <li key={m} className={`rounded border px-2 py-1 text-[11px] font-bold leading-none ${cls}`}>
          {m}
        </li>
      ))}
    </ul>
  );
}
