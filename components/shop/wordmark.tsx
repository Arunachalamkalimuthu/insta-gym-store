import Link from "next/link";
import { Logo } from "@/components/brand/logo";

/** Insta Gym logo linking home. Pass a height class; width follows. `tone="light"` on dark backgrounds. */
export function Wordmark({
  className = "h-8 sm:h-9",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
  priority?: boolean; // kept for call-site compatibility; the SVG logo needs no preloading
}) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center rounded-sm" aria-label="Insta Gym home">
      <Logo className={`${className} w-auto`} tone={tone} title="Insta Gym" />
    </Link>
  );
}
