export function PublishPill({ status }: { status: "published" | "draft" }) {
  const live = status === "published";
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${live ? "bg-[#e5f6ec] text-[#13693a]" : "bg-[#f1f2f4] text-[#4a5057]"}`}>
      <span className={`size-1.5 rounded-full ${live ? "bg-plate-green" : "bg-steel/60"}`} />
      {live ? "Published" : "Draft"}
    </span>
  );
}
