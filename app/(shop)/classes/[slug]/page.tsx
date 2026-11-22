import { ClassDetail } from "@/components/services/classes/class-detail";
import { CLASS_TYPES } from "@/lib/class-types";

export function generateStaticParams() {
  return CLASS_TYPES.map((c) => ({ slug: c.slug }));
}

export default async function Page({ params }: PageProps<"/classes/[slug]">) {
  const { slug } = await params;
  return <ClassDetail slug={slug} />;
}
