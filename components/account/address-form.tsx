"use client";

// Reusable UAE address form (controlled). The parent owns the values, runs validateAddress on submit
// and passes errors back in.
import { useEffect, useId, useRef, useState } from "react";
import { PinIcon } from "@/components/shop/icons";
import { inputCls } from "@/components/shop/ui";
import { distanceKm, roundPoint } from "@/lib/geo";
import { areaPoint, areasFor, EMIRATES, MAX_PIN_DISTANCE_KM, nearestArea, type NearestArea } from "@/lib/uae-areas";
import type { Emirate, GeoPoint } from "@/lib/types";
import { normalizeNational, type AddressErrors, type AddressValues } from "./helpers";
import { LocationPicker } from "./location-picker";
import { useAcc, type AccKey } from "./strings";

export const fieldInput = `${inputCls} !min-h-11 !py-2.5 !text-base sm:!text-sm`;

export function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-steel">{optional}</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-steel">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs font-medium text-plate-red-dark">
          {error}
        </p>
      )}
    </div>
  );
}

function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-steel/30 border-t-iron" />;
}

function AreaCombobox({
  id,
  emirate,
  value,
  onChange,
  error,
  hint,
}: {
  id: string;
  emirate: Emirate;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint: string;
}) {
  const { a } = useAcc();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const all = areasFor(emirate);
  const q = value.trim().toLowerCase();
  const options = (q ? all.filter((x) => x.name.toLowerCase().includes(q)) : all).filter((x) => x.name.toLowerCase() !== q || all.length === 1);
  const showAll = options;

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const pick = (name: string) => {
    onChange(name);
    setOpen(false);
    setActive(-1);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((i) => (showAll.length ? (i + 1) % showAll.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((i) => (showAll.length ? (i <= 0 ? showAll.length - 1 : i - 1) : -1));
    } else if (e.key === "Enter") {
      if (open && active >= 0 && showAll[active]) {
        e.preventDefault();
        pick(showAll[active].name);
      } else if (open) {
        e.preventDefault();
        setOpen(false);
      }
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      setActive(-1);
    }
  };

  const expanded = open && showAll.length > 0;
  return (
    <Field id={id} label={a("af.area")} error={error} hint={hint}>
      <div ref={wrapRef} className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : `${id}-hint`}
          autoComplete="off"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          className={fieldInput}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label={a("af.area")}
          hidden={!expanded}
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-auto rounded-md border border-line bg-white py-1 shadow-lg"
        >
          {showAll.map((o, i) => (
            <li
              key={o.name}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(o.name)}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2.5 text-sm ${i === active ? "bg-band font-medium" : ""}`}
            >
              {o.name}
            </li>
          ))}
        </ul>
      </div>
    </Field>
  );
}

type Locate = { s: "idle" } | { s: "busy" } | { s: "error"; text: string };

export function AddressForm({
  value,
  onChange,
  errors = {},
  idPrefix = "af-",
  showLabel = true,
  showContact = true,
  showDefault = true,
}: {
  value: AddressValues;
  onChange: (v: AddressValues) => void;
  errors?: AddressErrors;
  idPrefix?: string;
  showLabel?: boolean;
  showContact?: boolean;
  showDefault?: boolean;
}) {
  const { a } = useAcc();
  const [loc, setLoc] = useState<Locate>({ s: "idle" });
  const set = <K extends keyof AddressValues>(k: K, v: AddressValues[K]) => onChange({ ...value, [k]: v });
  const id = (k: string) => `${idPrefix}${k}`;
  const props = (k: keyof AddressErrors) => ({
    id: id(k),
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `${id(k)}-err` : undefined,
    className: fieldInput,
  });

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setLoc({ s: "error", text: a("af.unsupported") });
      return;
    }
    setLoc({ s: "busy" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = roundPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        const n = nearestArea(point.lat, point.lng);
        if (n.distanceKm > 80) {
          setLoc({ s: "error", text: a("af.outside") });
          return;
        }
        // The map flies to the pin, and its status line says where the pin is.
        onChange({ ...value, location: point, ...(n.distanceKm <= MAX_PIN_DISTANCE_KM ? { emirate: n.emirate, area: n.area } : {}) });
        setLoc({ s: "idle" });
      },
      (err) => {
        const key: AccKey = err.code === 1 ? "af.denied" : err.code === 3 ? "af.timeout" : "af.unavailable";
        setLoc({ s: "error", text: a(key) });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  // The customer moved the map: fill the emirate and area from the pin. Keep the current area when
  // it still fits: one they typed themselves (not from the list) in the same emirate, or a listed
  // area within 3 km of the pin (area centres are rough near borders).
  const pin = (point: GeoPoint, near: NearestArea | null) => {
    if (!near) {
      onChange({ ...value, location: point });
      return;
    }
    const listed = areaPoint(value.emirate, value.area);
    const keep = value.area.trim() !== "" && near.emirate === value.emirate && (!listed || distanceKm(point, listed) <= 3);
    onChange({ ...value, location: point, ...(keep ? {} : { emirate: near.emirate, area: near.area }) });
  };

  return (
    <div className="space-y-4">
      <LocationPicker
        value={value.location}
        emirate={value.emirate}
        area={value.area}
        onPin={pin}
        onUnpin={() => onChange({ ...value, location: undefined })}
      >
        <div className="mb-3">
          <button
            type="button"
            onClick={locate}
            disabled={loc.s === "busy"}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-iron bg-white px-4 py-2.5 text-sm font-semibold text-iron transition-colors hover:bg-band disabled:opacity-70 sm:w-auto"
          >
            {loc.s === "busy" ? <Spinner /> : <PinIcon className="size-4" />}
            {loc.s === "busy" ? a("af.locating") : a("af.locate")}
          </button>
          <p role={loc.s === "error" ? "alert" : "status"} className={`mt-2 text-sm text-plate-red-dark ${loc.s === "error" ? "" : "sr-only"}`}>
            {loc.s === "error" ? loc.text : loc.s === "busy" ? a("af.locating") : ""}
          </p>
        </div>
      </LocationPicker>

      {showLabel && (
        <div role="radiogroup" aria-label={a("af.label")} className="flex flex-wrap items-center gap-2">
          <span className="me-1 text-sm font-medium">{a("af.label")}</span>
          {(["Home", "Work", "Other"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={value.label === l}
              onClick={() => set("label", l)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                value.label === l ? "border-iron bg-iron text-white" : "border-[#cfd3d8] bg-white text-iron hover:border-iron"
              }`}
            >
              {a(`af.${l}` as AccKey)}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {showContact && (
          <>
            <Field id={id("name")} label={a("af.name")} error={errors.name}>
              <input {...props("name")} value={value.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
            </Field>
            <Field id={id("phone")} label={a("af.phone")} error={errors.phone}>
              <div className="flex" dir="ltr">
                <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-medium text-steel">+971</span>
                <input
                  {...props("phone")}
                  className={`${fieldInput} !rounded-s-none`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="50 123 4567"
                  value={value.phone}
                  onChange={(e) => set("phone", normalizeNational(e.target.value))}
                />
              </div>
            </Field>
          </>
        )}
        <Field id={id("emirate")} label={a("af.emirate")}>
          <select
            id={id("emirate")}
            className={fieldInput}
            value={value.emirate}
            autoComplete="address-level1"
            onChange={(e) => onChange({ ...value, emirate: e.target.value as Emirate, area: "", location: undefined })}
          >
            {EMIRATES.map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>
        </Field>
        <AreaCombobox id={id("area")} emirate={value.emirate} value={value.area} onChange={(v) => set("area", v)} error={errors.area} hint={a("af.areaHint")} />
        <div className="sm:col-span-2">
          <Field id={id("street")} label={a("af.street")} error={errors.street}>
            <input {...props("street")} value={value.street} onChange={(e) => set("street", e.target.value)} autoComplete="address-line1" />
          </Field>
        </div>
        <Field id={id("building")} label={a("af.building")} error={errors.building}>
          <input {...props("building")} value={value.building} onChange={(e) => set("building", e.target.value)} autoComplete="address-line2" />
        </Field>
        <Field id={id("flat")} label={a("af.flat")} optional={a("common.optional")}>
          <input id={id("flat")} className={fieldInput} value={value.flat} onChange={(e) => set("flat", e.target.value)} autoComplete="address-line3" inputMode="text" />
        </Field>
        <div className="sm:col-span-2">
          <Field id={id("landmark")} label={a("af.landmark")} optional={a("common.optional")}>
            <input id={id("landmark")} className={fieldInput} value={value.landmark} onChange={(e) => set("landmark", e.target.value)} placeholder={a("af.landmarkPh")} autoComplete="off" />
          </Field>
        </div>
      </div>

      {showDefault && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-plate-red" checked={value.isDefault} onChange={(e) => set("isDefault", e.target.checked)} />
          {a("af.default")}
        </label>
      )}
    </div>
  );
}
