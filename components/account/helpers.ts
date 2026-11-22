import type { SavedAddress } from "@/lib/auth";
import type { Emirate, GeoPoint } from "@/lib/types";
import type { Acc } from "./strings";

/** Form values for one address. `phone` holds the national part only, formatted like "50 123 4567". */
export interface AddressValues {
  label: SavedAddress["label"];
  name: string;
  phone: string;
  emirate: Emirate;
  area: string;
  street: string;
  building: string;
  flat: string;
  landmark: string;
  location?: GeoPoint; // map pin, when the customer placed one
  isDefault: boolean;
}
export type AddressErrors = Partial<Record<"name" | "phone" | "area" | "street" | "building", string>>;

export const emptyAddress = (over: Partial<AddressValues> = {}): AddressValues => ({
  label: "Home",
  name: "",
  phone: "",
  emirate: "Dubai",
  area: "",
  street: "",
  building: "",
  flat: "",
  landmark: "",
  isDefault: false,
  ...over,
});

/** Accepts 05X…, +971 5X…, 00971… or 5X… and returns "5X XXX XXXX" as the person types. */
export function normalizeNational(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00971")) d = d.slice(5);
  else if (d.startsWith("971")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5)].filter(Boolean).join(" ");
}

export const isValidNational = (v: string) => /^5\d{8}$/.test(v.replace(/\s/g, ""));
export const fullPhone = (national: string) => `+971 ${normalizeNational(national)}`;

export function validateAddress(v: AddressValues, a: Acc, opts: { contact?: boolean } = { contact: true }): AddressErrors {
  const e: AddressErrors = {};
  if (opts.contact !== false) {
    if (!v.name.trim()) e.name = a("ae.name");
    if (!isValidNational(v.phone)) e.phone = a("ae.phone");
  }
  if (!v.area.trim()) e.area = a("ae.area");
  if (!v.street.trim()) e.street = a("ae.street");
  if (!v.building.trim()) e.building = a("ae.building");
  return e;
}

export const fromSaved = (s: SavedAddress): AddressValues => ({
  label: s.label,
  name: s.name,
  phone: normalizeNational(s.phone),
  emirate: s.emirate,
  area: s.area,
  street: s.street,
  building: s.building,
  flat: s.flat ?? "",
  landmark: s.landmark ?? "",
  location: s.location,
  isDefault: s.isDefault,
});

export const toSaved = (v: AddressValues, id?: string): Omit<SavedAddress, "id"> & { id?: string } => ({
  id,
  label: v.label,
  name: v.name.trim(),
  phone: fullPhone(v.phone),
  emirate: v.emirate,
  area: v.area.trim(),
  street: v.street.trim(),
  building: v.building.trim(),
  flat: v.flat.trim() || undefined,
  landmark: v.landmark.trim() || undefined,
  location: v.location,
  isDefault: v.isDefault,
});

/** Address lines for display, in the order a courier reads them. */
export function addressLines(s: Pick<SavedAddress, "building" | "flat" | "street" | "area" | "emirate" | "landmark">): string[] {
  return [
    [s.flat, s.building].filter(Boolean).join(", "),
    s.street,
    `${s.area}, ${s.emirate}`,
    ...(s.landmark ? [s.landmark] : []),
  ];
}

/** Only same-site paths: must start with a single "/". */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
