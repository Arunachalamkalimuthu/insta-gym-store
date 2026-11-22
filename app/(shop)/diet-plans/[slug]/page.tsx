import { PlanDetail } from "@/components/services/content/plan-detail";
import { SEED_PLANS } from "@/components/services/content/seed-plans";

export function generateStaticParams() {
  return SEED_PLANS.map((p) => ({ slug: p.slug }));
}

export default async function DietPlanPage({ params }: PageProps<"/diet-plans/[slug]">) {
  const { slug } = await params;
  return <PlanDetail slug={slug} />;
}
