// Areas per emirate with approximate centroids, for the address form's area picker, the map pin
// and "Use my current location". Coordinates are rough (good to a kilometre or two), which is
// enough to suggest the nearest area for the customer to confirm.
import { distanceKm } from "./geo";
import type { Emirate, GeoPoint } from "./types";

export interface Area {
  name: string;
  lat: number;
  lng: number;
}

export const AREAS: Record<Emirate, Area[]> = {
  Dubai: [
    { name: "Dubai Marina", lat: 25.0805, lng: 55.1403 },
    { name: "JLT (Jumeirah Lake Towers)", lat: 25.0689, lng: 55.1442 },
    { name: "JVC (Jumeirah Village Circle)", lat: 25.0594, lng: 55.2092 },
    { name: "Downtown Dubai", lat: 25.1972, lng: 55.2744 },
    { name: "Business Bay", lat: 25.1852, lng: 55.2625 },
    { name: "Al Barsha", lat: 25.1124, lng: 55.1989 },
    { name: "Deira", lat: 25.2713, lng: 55.3086 },
    { name: "Bur Dubai", lat: 25.2532, lng: 55.2972 },
    { name: "Al Quoz", lat: 25.1389, lng: 55.2299 },
    { name: "Jumeirah", lat: 25.2048, lng: 55.2478 },
    { name: "Umm Suqeim", lat: 25.1426, lng: 55.2036 },
    { name: "Mirdif", lat: 25.2209, lng: 55.4208 },
    { name: "Al Nahda", lat: 25.2893, lng: 55.3737 },
    { name: "Al Qusais", lat: 25.2762, lng: 55.3814 },
    { name: "Dubai Silicon Oasis", lat: 25.1218, lng: 55.3813 },
    { name: "Arabian Ranches", lat: 25.0554, lng: 55.2677 },
    { name: "Dubai Hills Estate", lat: 25.1129, lng: 55.2428 },
    { name: "Palm Jumeirah", lat: 25.1124, lng: 55.139 },
    { name: "International City", lat: 25.1646, lng: 55.4059 },
    { name: "Discovery Gardens", lat: 25.0426, lng: 55.1349 },
    { name: "Motor City", lat: 25.0486, lng: 55.2394 },
    { name: "Dubai Sports City", lat: 25.0398, lng: 55.2217 },
    { name: "Al Warqa", lat: 25.1938, lng: 55.4204 },
    { name: "Karama", lat: 25.2427, lng: 55.3068 },
    { name: "Satwa", lat: 25.2251, lng: 55.2689 },
  ],
  "Abu Dhabi": [
    { name: "Abu Dhabi City Centre", lat: 24.4945, lng: 54.3705 },
    { name: "Al Reem Island", lat: 24.4989, lng: 54.4016 },
    { name: "Yas Island", lat: 24.4672, lng: 54.6037 },
    { name: "Saadiyat Island", lat: 24.5413, lng: 54.4348 },
    { name: "Khalifa City", lat: 24.4264, lng: 54.5796 },
    { name: "Al Raha Beach", lat: 24.4613, lng: 54.5911 },
    { name: "Mussafah", lat: 24.3593, lng: 54.4962 },
    { name: "Mohammed Bin Zayed City", lat: 24.3363, lng: 54.5421 },
    { name: "Al Khalidiyah", lat: 24.4684, lng: 54.3544 },
    { name: "Corniche", lat: 24.4777, lng: 54.3496 },
    { name: "Al Maryah Island", lat: 24.5012, lng: 54.3902 },
    { name: "Masdar City", lat: 24.4279, lng: 54.6197 },
    { name: "Al Ain", lat: 24.2075, lng: 55.7447 },
    { name: "Al Mushrif", lat: 24.4501, lng: 54.3857 },
    { name: "Baniyas", lat: 24.3012, lng: 54.6372 },
  ],
  Sharjah: [
    { name: "Al Nahda (Sharjah)", lat: 25.3033, lng: 55.3727 },
    { name: "Al Taawun", lat: 25.3248, lng: 55.3789 },
    { name: "Al Majaz", lat: 25.3263, lng: 55.3862 },
    { name: "Al Khan", lat: 25.3358, lng: 55.3735 },
    { name: "Muwaileh", lat: 25.2956, lng: 55.4637 },
    { name: "University City", lat: 25.2897, lng: 55.4891 },
    { name: "Al Qasimia", lat: 25.3578, lng: 55.3984 },
    { name: "Rolla", lat: 25.3586, lng: 55.3862 },
    { name: "Al Mamzar (Sharjah)", lat: 25.3112, lng: 55.3485 },
    { name: "Aljada", lat: 25.2961, lng: 55.4619 },
    { name: "Industrial Area", lat: 25.3113, lng: 55.4143 },
    { name: "Khorfakkan", lat: 25.3399, lng: 56.3563 },
  ],
  Ajman: [
    { name: "Al Nuaimiya", lat: 25.4016, lng: 55.4731 },
    { name: "Al Rashidiya", lat: 25.4091, lng: 55.4413 },
    { name: "Ajman Downtown", lat: 25.4052, lng: 55.5136 },
    { name: "Al Jurf", lat: 25.3889, lng: 55.4797 },
    { name: "Emirates City", lat: 25.3919, lng: 55.5339 },
    { name: "Al Hamidiya", lat: 25.4122, lng: 55.4701 },
  ],
  "Umm Al Quwain": [
    { name: "UAQ Old Town", lat: 25.5647, lng: 55.5553 },
    { name: "Al Salamah", lat: 25.5201, lng: 55.5809 },
    { name: "Al Raas", lat: 25.5567, lng: 55.5421 },
    { name: "Falaj Al Mualla", lat: 25.3401, lng: 55.7589 },
  ],
  "Ras Al Khaimah": [
    { name: "Al Nakheel", lat: 25.7894, lng: 55.9486 },
    { name: "Al Hamra", lat: 25.6879, lng: 55.7836 },
    { name: "Al Dhait", lat: 25.7662, lng: 55.9531 },
    { name: "Mina Al Arab", lat: 25.7129, lng: 55.7777 },
    { name: "Julfar", lat: 25.7971, lng: 55.9627 },
    { name: "Khuzam", lat: 25.7479, lng: 55.9461 },
  ],
  Fujairah: [
    { name: "Fujairah City", lat: 25.1288, lng: 56.3265 },
    { name: "Dibba Al Fujairah", lat: 25.5912, lng: 56.2619 },
    { name: "Mirbah", lat: 25.2036, lng: 56.3599 },
    { name: "Al Faseel", lat: 25.1204, lng: 56.3414 },
    { name: "Kalba", lat: 25.0589, lng: 56.3562 },
  ],
};

export const EMIRATES = Object.keys(AREAS) as Emirate[];

export function areasFor(emirate: Emirate): Area[] {
  return AREAS[emirate] ?? [];
}

export interface NearestArea {
  emirate: Emirate;
  area: string;
  distanceKm: number;
}

export function nearestArea(lat: number, lng: number): NearestArea {
  let best: NearestArea = { emirate: "Dubai", area: AREAS.Dubai[0].name, distanceKm: Infinity };
  for (const emirate of EMIRATES) {
    for (const a of AREAS[emirate]) {
      const d = distanceKm({ lat, lng }, a);
      if (d < best.distanceKm) best = { emirate, area: a.name, distanceKm: d };
    }
  }
  return best;
}

/** A pin further than this from every listed area is probably not on a building we deliver to. */
export const MAX_PIN_DISTANCE_KM = 15;

/** Rough centre of each emirate's main city, for a map's starting view. */
export const EMIRATE_CENTRES: Record<Emirate, GeoPoint> = {
  Dubai: { lat: 25.2048, lng: 55.2708 },
  "Abu Dhabi": { lat: 24.4539, lng: 54.3773 },
  Sharjah: { lat: 25.3463, lng: 55.4209 },
  Ajman: { lat: 25.4052, lng: 55.5136 },
  "Umm Al Quwain": { lat: 25.5647, lng: 55.5553 },
  "Ras Al Khaimah": { lat: 25.7895, lng: 55.9432 },
  Fujairah: { lat: 25.1288, lng: 56.3265 },
};

/** The box a map may pan within: [west, south], [east, north]. Covers all seven emirates. */
export const UAE_BOUNDS: [[number, number], [number, number]] = [
  [51.4, 22.5],
  [56.5, 26.3],
];

/** Names a listed area answers to: "JVC (Jumeirah Village Circle)" also matches "JVC" and
 * "Jumeirah Village Circle"; "Al Nahda (Sharjah)" also matches "Al Nahda". */
function namesOf(listed: string): string[] {
  const full = listed.toLowerCase();
  const m = full.match(/^(.*?)\s*\((.*)\)$/);
  if (!m) return [full];
  const isEmirate = (EMIRATES as string[]).some((e) => e.toLowerCase() === m[2]);
  return isEmirate ? [full, m[1]] : [full, m[1], m[2]];
}

/** The listed area with this name in this emirate (case-insensitive), if there is one. */
export function areaPoint(emirate: Emirate, area: string): Area | undefined {
  const q = area.trim().toLowerCase();
  if (!q) return undefined;
  return areasFor(emirate).find((a) => namesOf(a.name).includes(q));
}
