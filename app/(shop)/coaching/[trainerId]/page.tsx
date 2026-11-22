import { TrainerProfile } from "@/components/services/coaching/trainer-profile";
import { TRAINERS } from "@/lib/coaching-trainers";

export const metadata = { title: "Book a trainer" };

export function generateStaticParams() {
  return TRAINERS.map((t) => ({ trainerId: t.id }));
}

export default async function TrainerPage({ params }: PageProps<"/coaching/[trainerId]">) {
  const { trainerId } = await params;
  return <TrainerProfile trainerId={trainerId} />;
}
