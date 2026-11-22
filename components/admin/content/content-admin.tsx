"use client";

import { useState } from "react";
import { Loading, PageHeader } from "@/components/admin/ui";
import { useHydrated } from "@/lib/store";
import { BlogTab } from "./blog-tab";
import { PlansTab } from "./plans-tab";
import { SalesTab } from "./sales-tab";

const TABS = [
  { id: "blog", label: "Blog posts" },
  { id: "plans", label: "Diet plans" },
  { id: "sales", label: "Plan sales" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function ContentAdmin() {
  const hydrated = useHydrated();
  const [tab, setTab] = useState<TabId>("blog");
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const i = (TABS.findIndex((t) => t.id === tab) + d + TABS.length) % TABS.length;
    setTab(TABS[i].id);
    document.getElementById(`ct-${TABS[i].id}`)?.focus();
  };
  return (
    <>
      <PageHeader title="Content" sub="Blog posts, diet plans and plan sales." />
      <div role="tablist" aria-label="Content sections" onKeyDown={onKey} className="no-scrollbar -mx-4 mb-5 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`ct-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls="ct-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-plate-blue ${tab === t.id ? "border-plate-red text-iron" : "border-transparent text-steel hover:text-iron"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="ct-panel" role="tabpanel" aria-labelledby={`ct-${tab}`}>
        {!hydrated ? <Loading /> : tab === "blog" ? <BlogTab /> : tab === "plans" ? <PlansTab /> : <SalesTab />}
      </div>
    </>
  );
}
