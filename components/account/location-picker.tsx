"use client";

// Delivery pin: the customer moves the map under a fixed centre pin (the Careem/Uber pattern).
// MapLibre GL with OpenFreeMap tiles (free, no key). The library loads only when a form shows
// the map. Embedded maps use cooperative gestures, so scrolling the page never moves the pin:
// two fingers on phones, Ctrl/⌘ + scroll to zoom on computers, plain drag with a mouse.
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CheckIcon, PinIcon } from "@/components/shop/icons";
import { distanceKm, roundPoint } from "@/lib/geo";
import type { Emirate, GeoPoint } from "@/lib/types";
import { areaPoint, EMIRATE_CENTRES, MAX_PIN_DISTANCE_KM, nearestArea, UAE_BOUNDS, type NearestArea } from "@/lib/uae-areas";
import { useLoc, type LocKey } from "./location-strings";

export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
/** How long to wait for the map style before showing the offline fallback. */
export const MAP_TIMEOUT_MS = 20000;

type MapLibre = typeof import("maplibre-gl");

/** Loads MapLibre on demand: it is large and only pages with a map need it. */
export async function loadMapLibre(): Promise<MapLibre> {
  const mod = await import("maplibre-gl");
  return (mod as unknown as { default?: MapLibre }).default ?? mod;
}

const LATIN_NAME = ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name:latin"], ["get", "name_int"]];

/**
 * Place names in Latin script only. The base style prints "Latin + Arabic", and Arabic labels
 * would need MapLibre's RTL text plugin to shape correctly.
 */
export function applyLatinLabels(map: MapLibreMap) {
  for (const layer of map.getStyle()?.layers ?? []) {
    if (layer.type !== "symbol") continue;
    const field = map.getLayoutProperty(layer.id, "text-field");
    if (field && JSON.stringify(field).includes("name")) map.setLayoutProperty(layer.id, "text-field", LATIN_NAME);
  }
}

/** Red pin whose tip marks the exact spot; `lifted` while the map moves. */
export function CentrePin({ lifted = false }: { lifted?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-[2]">
      <span
        className={`absolute left-0 top-0 block h-2 w-4 rounded-[50%] bg-iron/35 motion-safe:transition-[transform,opacity] motion-safe:duration-150 ${lifted ? "opacity-50" : ""}`}
        style={{ transform: `translate(-50%, -50%) scale(${lifted ? 1.4 : 1})` }}
      />
      <svg
        width="34"
        height="46"
        viewBox="0 0 34 46"
        className="absolute left-0 top-0 text-plate-red drop-shadow-[0_2px_3px_rgba(16,24,40,0.35)] motion-safe:transition-transform motion-safe:duration-150"
        style={{ transform: `translate(-50%, ${lifted ? "calc(-100% - 10px)" : "-100%"})` }}
      >
        <path d="M17 45C17 45 33 28.4 33 17A16 16 0 0 0 1 17C1 28.4 17 45 17 45Z" fill="currentColor" stroke="#fff" strokeWidth="2" />
        <circle cx="17" cy="17" r="6" fill="#fff" />
      </svg>
    </div>
  );
}

type View = { center: GeoPoint; zoom: number };
type MapState = "loading" | "ready" | "failed";

function startView(value: GeoPoint | undefined, emirate: Emirate, area: string): View {
  if (value) return { center: value, zoom: 16 };
  const known = areaPoint(emirate, area);
  if (known) return { center: { lat: known.lat, lng: known.lng }, zoom: 14 };
  return { center: EMIRATE_CENTRES[emirate] ?? EMIRATE_CENTRES.Dubai, zoom: 11 };
}

/** Moves the map for the form (not the customer), so the move doesn't count as a new pin. */
function flyTo(map: MapLibreMap, p: GeoPoint, zoom: number) {
  map.flyTo({ center: [p.lng, p.lat], zoom, duration: 800, essential: false }, { programmatic: true });
}

const isProgrammatic = (e: object) => (e as { programmatic?: boolean }).programmatic === true;

export function LocationPicker({
  value,
  emirate,
  area,
  onPin,
  onUnpin,
  children,
}: {
  /** The confirmed pin, if the customer placed one. */
  value?: GeoPoint;
  emirate: Emirate;
  area: string;
  /** The customer moved the map. `near` is null when the pin is far from every listed area. */
  onPin: (point: GeoPoint, near: NearestArea | null) => void;
  /** The form moved the map to another area, so the old pin no longer applies. */
  onUnpin: () => void;
  /** Rendered between the instructions and the map (for example "Use my current location"). */
  children?: ReactNode;
}) {
  const { m, dir } = useLoc();
  const uid = useId();
  const helpId = `${uid}-help`;
  const titleId = `${uid}-title`;
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const viewRef = useRef<View | null>(null);
  const [state, setState] = useState<MapState>("loading");
  const [moving, setMoving] = useState(false);

  // Latest props and text for the map's event handlers, which are attached once.
  const latest = useRef({ value, emirate, area, onPin, onUnpin, m });
  useEffect(() => {
    latest.current = { value, emirate, area, onPin, onUnpin, m };
  });

  // Create the map (again if the reading direction changes, to move the zoom buttons).
  useEffect(() => {
    let cancelled = false;
    let removed = false;
    let map: MapLibreMap | null = null;
    let timer: number | undefined;

    const dispose = () => {
      if (timer) window.clearTimeout(timer);
      if (map && !removed) {
        removed = true;
        map.remove();
      }
      mapRef.current = null;
    };
    const fail = () => {
      if (cancelled) return;
      dispose();
      setState("failed");
    };

    loadMapLibre()
      .then((ml) => {
        if (cancelled || !boxRef.current) return;
        const { value: v, emirate: em, area: ar, m: t } = latest.current;
        const start = viewRef.current ?? startView(v, em, ar);
        const ui: Record<string, string> = {
          "Map.Title": t("map.label"),
          "NavigationControl.ZoomIn": t("map.zoomIn"),
          "NavigationControl.ZoomOut": t("map.zoomOut"),
          "AttributionControl.ToggleAttribution": t("map.credits"),
          "CooperativeGesturesHandler.MobileHelpText": t("map.twoFingers"),
          "CooperativeGesturesHandler.WindowsHelpText": t("map.ctrlScroll"),
          "CooperativeGesturesHandler.MacHelpText": t("map.cmdScroll"),
        };
        let styled = false;
        map = new ml.Map({
          container: boxRef.current,
          style: MAP_STYLE_URL,
          center: [start.center.lng, start.center.lat],
          zoom: start.zoom,
          minZoom: 6,
          maxZoom: 19,
          maxBounds: UAE_BOUNDS,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          maxPitch: 0,
          cooperativeGestures: true,
          attributionControl: { compact: true },
          locale: ui,
        });
        const created = map;
        mapRef.current = created;
        created.touchZoomRotate.disableRotation();
        created.keyboard.disableRotation();
        created.addControl(new ml.NavigationControl({ showCompass: false }), dir === "rtl" ? "top-left" : "top-right");
        created.getCanvas().setAttribute("aria-describedby", helpId);

        created.on("style.load", () => {
          styled = true;
          if (timer) window.clearTimeout(timer);
          applyLatinLabels(created);
          if (!cancelled) setState("ready");
        });
        created.on("error", () => {
          // Before the style loads, an error means no map at all (offline, blocked). Leave the
          // map's own event loop before removing it.
          if (!styled) window.setTimeout(fail, 0);
        });
        created.on("movestart", (e) => {
          if (e.originalEvent || isProgrammatic(e)) setMoving(true);
        });
        created.on("moveend", (e) => {
          setMoving(false);
          const c = created.getCenter();
          viewRef.current = { center: { lat: c.lat, lng: c.lng }, zoom: created.getZoom() };
          // Only the customer's own moves place the pin (not resizes or the form's fly-tos).
          if (!e.originalEvent) return;
          const point = roundPoint({ lat: c.lat, lng: c.lng });
          const near = nearestArea(point.lat, point.lng);
          latest.current.onPin(point, near.distanceKm <= MAX_PIN_DISTANCE_KM ? near : null);
        });
        timer = window.setTimeout(() => {
          if (!styled) fail();
        }, MAP_TIMEOUT_MS);
      })
      .catch(fail);

    return () => {
      cancelled = true;
      dispose();
    };
  }, [dir, helpId]);

  // A pin from outside the map (current location, an edited saved address): bring it into view.
  const lat = value?.lat;
  const lng = value?.lng;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || lat === undefined || lng === undefined) return;
    const c = map.getCenter();
    if (distanceKm({ lat: c.lat, lng: c.lng }, { lat, lng }) < 0.03) return; // already there (the map placed it)
    flyTo(map, { lat, lng }, Math.max(map.getZoom(), 16));
  }, [lat, lng]);

  // The customer chose an area or emirate in the form: show it, unless the map is already there.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const c = map.getCenter();
    const here = nearestArea(c.lat, c.lng);
    const target = areaPoint(emirate, area);
    if (target) {
      if (here.emirate === emirate && here.area === target.name) return;
      const pin = latest.current.value;
      if (pin) {
        // Keep a pin that belongs to the chosen area (for example one from "Use my current location").
        const pinArea = nearestArea(pin.lat, pin.lng);
        if ((pinArea.emirate === emirate && pinArea.area === target.name) || distanceKm(pin, target) <= 3) return;
      }
      flyTo(map, target, 14);
      if (pin) latest.current.onUnpin();
    } else if (here.emirate !== emirate) {
      flyTo(map, EMIRATE_CENTRES[emirate] ?? EMIRATE_CENTRES.Dubai, 11);
    }
  }, [emirate, area]);

  const near = value ? nearestArea(value.lat, value.lng) : null;
  const far = !!near && near.distanceKm > MAX_PIN_DISTANCE_KM;
  // Name the form's area when the pin is plausibly in it (centroids are rough near area borders).
  const formArea = areaPoint(emirate, area);
  const place = value && formArea && distanceKm(value, formArea) <= 3 ? { area: formArea.name, emirate } : near;
  const status: { key: LocKey; tone: "ok" | "warn" } | null = !near
    ? null
    : far
      ? { key: "map.far", tone: "warn" }
      : { key: "map.pinned", tone: "ok" };

  return (
    <section aria-labelledby={titleId}>
      <div className="flex items-baseline justify-between gap-2">
        <p id={titleId} className="text-sm font-medium">
          {m("map.title")}
        </p>
        <span className="text-xs text-steel">{m("map.optional")}</span>
      </div>
      <p id={helpId} className="mb-3 mt-0.5 text-xs text-steel">
        {m("map.help")}
      </p>
      {children}
      {state === "failed" ? (
        <p role="status" className="flex items-start gap-3 rounded-lg border border-dashed border-[#cfd3d8] bg-band px-4 py-4 text-sm text-steel">
          <PinIcon className="mt-0.5 size-5 shrink-0" />
          {m("map.failed")}
        </p>
      ) : (
        <div className="relative h-60 overflow-hidden rounded-lg border border-line bg-band sm:h-[280px]" dir="ltr">
          <div
            ref={boxRef}
            // size-full, not absolute inset-0: maplibre-gl.css (unlayered) forces position: relative on this element
            className="size-full [&_.maplibregl-canvas:focus-visible]:outline-3 [&_.maplibregl-canvas:focus-visible]:-outline-offset-3 [&_.maplibregl-canvas:focus-visible]:outline-solid [&_.maplibregl-canvas:focus-visible]:outline-plate-blue"
          />
          <CentrePin lifted={moving} />
          {state === "loading" && (
            <p className="pointer-events-none absolute inset-x-0 bottom-3 z-[3] text-center text-xs font-medium text-steel" dir={dir}>
              {m("map.loading")}
            </p>
          )}
        </div>
      )}
      <p
        aria-live="polite"
        className={`mt-2 flex min-h-5 items-start gap-1.5 text-sm font-medium ${status?.tone === "warn" ? "text-plate-red-dark" : "text-plate-green"}`}
      >
        {status && place && (
          <>
            {status.tone === "ok" && <CheckIcon className="mt-0.5 size-4 shrink-0" />}
            <span>{m(status.key, { area: place.area, emirate: place.emirate })}</span>
          </>
        )}
      </p>
    </section>
  );
}
