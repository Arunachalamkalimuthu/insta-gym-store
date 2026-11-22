"use client";

// Interface text for the map pin on address forms and saved addresses (English and Arabic).
import { useLocale } from "@/lib/i18n";

const en = {
  "map.title": "Pin your location",
  "map.optional": "optional",
  "map.help": "Move the map to put the pin on your building's entrance.",
  "map.label": "Map. Drag it, or use the arrow keys, to put the pin on your building.",
  "map.loading": "Loading the map…",
  "map.failed": "The map couldn't load. You can still type your address below.",
  "map.pinned": "Pinned near {area}, {emirate}.",
  "map.far": "Move the pin to your building in the UAE.",
  "map.zoomIn": "Zoom in",
  "map.zoomOut": "Zoom out",
  "map.credits": "Map credits",
  "map.twoFingers": "Use two fingers to move the map",
  "map.ctrlScroll": "Use Ctrl + scroll to zoom the map",
  "map.cmdScroll": "Use ⌘ + scroll to zoom the map",
  "map.pinnedOnMap": "Pinned on map",
  "map.view": "View on map",
  "map.newTab": "opens in a new tab",
};

export type LocKey = keyof typeof en;

const ar: Record<LocKey, string> = {
  "map.title": "حدّد موقعك على الخريطة",
  "map.optional": "اختياري",
  "map.help": "حرّك الخريطة لوضع الدبوس على مدخل مبناك.",
  "map.label": "خريطة. اسحبها أو استخدم مفاتيح الأسهم لوضع الدبوس على مبناك.",
  "map.loading": "جارٍ تحميل الخريطة…",
  "map.failed": "تعذّر تحميل الخريطة. يمكنك كتابة عنوانك أدناه.",
  "map.pinned": "الدبوس بالقرب من {area}، {emirate}.",
  "map.far": "حرّك الدبوس إلى مبناك داخل الإمارات.",
  "map.zoomIn": "تكبير",
  "map.zoomOut": "تصغير",
  "map.credits": "مصادر الخريطة",
  "map.twoFingers": "استخدم إصبعين لتحريك الخريطة",
  "map.ctrlScroll": "استخدم Ctrl مع التمرير لتكبير الخريطة",
  "map.cmdScroll": "استخدم ⌘ مع التمرير لتكبير الخريطة",
  "map.pinnedOnMap": "مثبّت على الخريطة",
  "map.view": "عرض على الخريطة",
  "map.newTab": "يفتح في علامة تبويب جديدة",
};

export function useLoc() {
  const { locale, dir } = useLocale();
  const dict: Record<LocKey, string> = locale === "ar" ? ar : en;
  const m = (key: LocKey, vars?: Record<string, string | number>) => {
    let s: string = dict[key] ?? en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  return { m, locale, dir };
}
