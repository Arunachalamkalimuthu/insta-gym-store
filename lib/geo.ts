// Small helpers for map pins (WGS84 latitude/longitude).
import type { GeoPoint } from "./types";

/** About one metre of precision, which is all a delivery pin needs. */
export const roundPoint = (p: GeoPoint): GeoPoint => ({
  lat: Math.round(p.lat * 1e5) / 1e5,
  lng: Math.round(p.lng * 1e5) / 1e5,
});

/** Great-circle distance in kilometres. */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** "25.07630, 55.14030" — the format couriers paste into their maps app. */
export const formatPoint = (p: GeoPoint) => `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;

/** Opens the exact pin in Google Maps (app on phones, website elsewhere). */
export const googleMapsUrl = (p: GeoPoint) => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;

/** Opens a place search in Google Maps, for addresses without a pin. */
export const googleMapsSearchUrl = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
