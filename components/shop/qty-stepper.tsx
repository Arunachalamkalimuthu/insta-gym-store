import { MinusIcon, PlusIcon } from "./icons";

export function QtyStepper({
  value,
  onChange,
  max = 99,
  min = 1,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  min?: number;
  label: string;
}) {
  const btn = "grid h-full w-10 place-items-center text-iron hover:bg-band disabled:cursor-not-allowed disabled:text-steel/40";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center h-11 rounded-md border border-[#cfd3d8] bg-white">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <MinusIcon className="size-4" />
      </button>
      <span className="tabular min-w-8 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
