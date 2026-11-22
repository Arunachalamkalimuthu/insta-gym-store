import { ArrowDownIcon, ArrowUpIcon } from "./icons";
import { cardCls } from "./ui";

export function Delta({ pct, label, invert = false }: { pct: number | null; label: string; invert?: boolean }) {
  if (pct === null) return <p className="mt-2 text-xs text-steel">No orders to compare {label.replace(/^vs /, "with ")}</p>;
  const flat = Math.abs(pct) < 0.05;
  const good = invert ? pct < 0 : pct > 0;
  const cls = flat ? "text-steel" : good ? "text-[#13804a]" : "text-[#c4252c]";
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-xs text-steel">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${cls}`}>
        {!flat && (pct > 0 ? <ArrowUpIcon /> : <ArrowDownIcon />)}
        {flat ? "0.0%" : `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`}
      </span>
      <span>{label}</span>
    </p>
  );
}

export function Kpi({
  label,
  value,
  note,
  urgent = false,
  delta,
  deltaLabel,
  invertDelta,
}: {
  label: string;
  value: string;
  note?: string;
  urgent?: boolean;
  delta?: number | null;
  deltaLabel?: string;
  invertDelta?: boolean;
}) {
  return (
    <div className={`${cardCls} p-5 ${urgent ? "!border-[#f3c9a2] !bg-[#fffaf3]" : ""}`}>
      <p className="text-[13px] font-medium text-steel">{label}</p>
      <p className={`tabular mt-1.5 text-[28px] font-semibold leading-tight tracking-tight ${urgent ? "text-[#8a5200]" : "text-iron"}`}>{value}</p>
      {deltaLabel !== undefined && delta !== undefined && <Delta pct={delta} label={deltaLabel} invert={invertDelta} />}
      {note && <p className="mt-2 text-xs text-steel">{note}</p>}
    </div>
  );
}
