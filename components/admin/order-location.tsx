"use client";

// Where the courier should go: the customer's map pin, or the area centre when there is no pin.
import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { applyLatinLabels, CentrePin, loadMapLibre, MAP_STYLE_URL, MAP_TIMEOUT_MS } from "@/components/account/location-picker";
import { formatPoint, googleMapsSearchUrl, googleMapsUrl } from "@/lib/geo";
import type { GeoPoint, Order } from "@/lib/types";
import { areaPoint, EMIRATE_CENTRES } from "@/lib/uae-areas";
import { btnSecondary, Panel } from "./ui";

type Kind = "pin" | "area" | "emirate";

function StaticMap({ center, zoom, kind }: { center: GeoPoint; zoom: number; kind: Kind }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const { lat, lng } = center;

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;
    let timer: number | undefined;
    const dispose = () => {
      if (timer) window.clearTimeout(timer);
      map?.remove();
      map = null;
    };
    const fail = () => {
      if (cancelled) return;
      dispose();
      setState("failed");
    };
    loadMapLibre()
      .then((ml) => {
        if (cancelled || !boxRef.current) return;
        let styled = false;
        const created = new ml.Map({
          container: boxRef.current,
          style: MAP_STYLE_URL,
          center: [lng, lat],
          zoom,
          interactive: false,
          attributionControl: { compact: true },
          locale: { "Map.Title": "Map of the delivery location" },
        });
        map = created;
        created.on("style.load", () => {
          styled = true;
          if (timer) window.clearTimeout(timer);
          applyLatinLabels(created);
          if (!cancelled) setState("ready");
        });
        created.on("error", () => {
          if (!styled) window.setTimeout(fail, 0);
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
  }, [lat, lng, zoom]);

  if (state === "failed") {
    return (
      <p className="rounded-lg border border-dashed border-[#d5d9de] bg-[#f8f9fb] px-4 py-6 text-center text-sm text-steel">
        The map couldn&apos;t load. Use the link below to open the location.
      </p>
    );
  }
  return (
    <div className="relative h-60 overflow-hidden rounded-lg border border-line bg-[#f1f2f4]" dir="ltr">
      {/* size-full, not absolute inset-0: maplibre-gl.css (unlayered) forces position: relative here */}
      <div ref={boxRef} className="size-full" />
      {kind === "pin" ? (
        <CentrePin />
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[2] block size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#c27a00] bg-[#ffb020]/15"
        />
      )}
      {state === "loading" && <p className="pointer-events-none absolute inset-x-0 bottom-2 z-[3] text-center text-xs text-steel">Loading map…</p>}
    </div>
  );
}

export function OrderLocation({ order }: { order: Order }) {
  const { address } = order;
  const pin = address.location;
  const listed = pin ? undefined : areaPoint(address.emirate, address.area);
  const kind: Kind = pin ? "pin" : listed ? "area" : "emirate";
  const center: GeoPoint = pin ?? (listed ? { lat: listed.lat, lng: listed.lng } : (EMIRATE_CENTRES[address.emirate] ?? EMIRATE_CENTRES.Dubai));
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  const copy = async () => {
    if (!pin) return;
    try {
      await navigator.clipboard.writeText(formatPoint(pin));
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  };

  const badge =
    kind === "pin" ? (
      <span className="rounded-full bg-[#e5f6ec] px-2 py-0.5 text-xs font-semibold text-[#13693a]">Customer pin</span>
    ) : (
      <span className="rounded-full bg-[#fff4e0] px-2 py-0.5 text-xs font-semibold text-[#8a5200]">Approximate</span>
    );

  return (
    <Panel title="Delivery location" actions={badge}>
      <StaticMap key={`${center.lat},${center.lng}`} center={center} zoom={kind === "pin" ? 15 : kind === "area" ? 13 : 10} kind={kind} />
      {pin ? (
        <p className="mt-3 text-sm">
          Pinned by the customer at{" "}
          <span className="tabular font-medium" dir="ltr">
            {formatPoint(pin)}
          </span>
        </p>
      ) : (
        <p className="mt-3 text-sm text-steel">
          Approximate: {kind === "area" ? "area" : "emirate"} centre, no pin from customer. Call the customer to confirm the building.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={pin ? googleMapsUrl(pin) : googleMapsSearchUrl(`${address.area}, ${address.emirate}, United Arab Emirates`)}
          target="_blank"
          rel="noopener noreferrer"
          className={btnSecondary}
        >
          Open in Google Maps
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        {pin && (
          <button type="button" onClick={() => void copy()} className={btnSecondary}>
            Copy coordinates
          </button>
        )}
      </div>
      <p aria-live="polite" className={`mt-2 min-h-4 text-xs ${copied === "fail" ? "text-[#a31d24]" : "text-steel"}`}>
        {copied === "ok" ? "Coordinates copied." : copied === "fail" ? "Couldn't copy. Select the coordinates above instead." : ""}
      </p>
    </Panel>
  );
}
