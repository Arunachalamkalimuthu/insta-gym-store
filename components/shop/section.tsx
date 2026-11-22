import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronIcon } from "./icons";
import { wrap } from "./ui";

export function Section({
  title,
  href,
  hrefLabel,
  aside,
  children,
  band = false,
  id,
  className = "",
}: {
  title: string;
  href?: string;
  hrefLabel?: string;
  aside?: ReactNode;
  children: ReactNode;
  band?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`${band ? "bg-band" : ""} ${className} scroll-mt-32`}>
      <div className={`${wrap} py-8 lg:py-10`}>
        <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mb-5">
          <h2 className="display text-[1.65rem] sm:text-4xl">{title}</h2>
          {aside}
          {href && (
            <Link href={href} className="ms-auto inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-plate-red hover:text-plate-red-dark hover:underline">
              {hrefLabel}
              <ChevronIcon className="size-4 rtl:rotate-180" />
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
