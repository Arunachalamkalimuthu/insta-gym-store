import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/lib/types";
import { ORDER_STATUS_LABEL } from "@/lib/format";

const STATUS_CLS: Record<OrderStatus, { pill: string; dot: string }> = {
  placed: { pill: "bg-[#fff4e0] text-[#8a5200]", dot: "bg-[#f5a524]" },
  confirmed: { pill: "bg-[#e8effd] text-[#1a43a1]", dot: "bg-plate-blue" },
  packed: { pill: "bg-[#f1ebfb] text-[#5b34a3]", dot: "bg-[#7a4bd1]" },
  "out-for-delivery": { pill: "bg-[#e2f5f6] text-[#0f6b73]", dot: "bg-[#14a3ad]" },
  delivered: { pill: "bg-[#e5f6ec] text-[#13693a]", dot: "bg-plate-green" },
  cancelled: { pill: "bg-[#fdebec] text-[#a31d24]", dot: "bg-plate-red" },
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const c = STATUS_CLS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${c.pill}`}>
      <span className={`size-1.5 rounded-full ${c.dot}`} />
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

export const PAYMENT_LABEL: Record<PaymentMethod, string> = { cod: "Cash on delivery", card: "Card", tabby: "Tabby" };
export const PAYMENT_SHORT: Record<PaymentMethod, string> = { cod: "COD", card: "Card", tabby: "Tabby" };

const PAY_STATUS: Record<PaymentStatus, { label: string; cls: string }> = {
  pending: { label: "Pending", cls: "bg-[#f1f2f4] text-[#4a5057]" },
  paid: { label: "Paid", cls: "bg-[#e5f6ec] text-[#13693a]" },
  refunded: { label: "Refunded", cls: "bg-[#fdebec] text-[#a31d24]" },
};

export function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  const c = PAY_STATUS[status];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${c.cls}`}>{c.label}</span>;
}

export function PaymentCell({ method, status }: { method: PaymentMethod; status: PaymentStatus }) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span className="text-iron">{PAYMENT_SHORT[method]}</span>
      <PaymentStatusPill status={status} />
    </span>
  );
}
