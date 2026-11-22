"use client";

import Link from "next/link";
import { ArrowIcon } from "@/components/shop/icons";
import { Section } from "@/components/shop/section";
import { btnPrimary } from "@/components/shop/ui";
import { useCoaching } from "@/lib/coaching";
import { TrainerCard, useC } from "./shared";

/** Home page section: four trainers and a way into the booking flow. */
export function CoachingTeaser() {
  const { t } = useC();
  const { trainers } = useCoaching();
  return (
    <Section title={t("teaser.title")} href="/coaching" hrefLabel={t("teaser.all")} aside={<p className="hidden text-sm text-steel md:block">{t("teaser.sub")}</p>}>
      <p className="-mt-2 mb-4 text-sm text-steel md:hidden">{t("teaser.sub")}</p>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {trainers.map((tr) => (
          <li key={tr.id}>
            <TrainerCard trainer={tr} compact />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <Link href="/coaching#trainers" className={`${btnPrimary} h-12 w-full px-8 text-[15px] sm:w-auto`}>
          {t("teaser.cta")}
          <ArrowIcon className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </Section>
  );
}
