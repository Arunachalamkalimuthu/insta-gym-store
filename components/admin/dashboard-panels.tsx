"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { aed, formatDate, ORDER_FLOW, ORDER_STATUS_LABEL, variantLabel } from "@/lib/format";
import { lowStockVariants, topProducts } from "@/lib/selectors";
import { catalog } from "@/lib/store";
import type { Order, OrderStatus, PaymentMethod, Product, Settings } from "@/lib/types";
import { CheckIcon, PackageCheckIcon } from "./icons";
import { ProductThumb } from "./product-thumb";
import { PAYMENT_SHORT, StatusPill } from "./status-pill";
import { showToast } from "./toast";
import { btnPrimary, btnSecondary, btnSm, EmptyState, linkCls, Panel, tableCls, td, tdR, th, thR, trHover } from "./ui";
import { adminOrderPath, adminProductPath } from "@/lib/routes";

export const NEXT_ACTION: Partial<Record<OrderStatus, string>> = {
  placed: "Confirm order",
  confirmed: "Mark as packed",
  packed: "Mark as out for delivery",
  "out-for-delivery": "Mark as delivered",
};

export function nextStatus(s: OrderStatus): OrderStatus | null {
  const i = ORDER_FLOW.indexOf(s);
  return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null;
}

export function RecentOrders({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const rows = orders.slice(0, 8);
  return (
    <Panel
      title="Recent orders"
      flush
      actions={
        <Link href="/admin/orders" className={`${linkCls} text-sm`}>
          View all orders
        </Link>
      }
    >
      {rows.length === 0 ? (
        <EmptyState title="No orders yet">Orders placed in the store will appear here.</EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className={tableCls}>
            <thead>
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Date</th>
                <th className={th}>Customer</th>
                <th className={thR}>Total</th>
                <th className={th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} onClick={() => router.push(adminOrderPath(o.id))} className={trHover}>
                  <td className={td}>
                    <Link href={adminOrderPath(o.id)} className="font-semibold text-iron hover:underline" onClick={(e) => e.stopPropagation()}>
                      {o.id}
                    </Link>
                  </td>
                  <td className={`${td} whitespace-nowrap text-steel`}>{formatDate(o.createdAt)}</td>
                  <td className={td}>{o.customer.name}</td>
                  <td className={`${tdR} font-medium`}>{aed(o.total)}</td>
                  <td className={td}>
                    <StatusPill status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

export function FulfilQueue({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const queue = orders
    .filter((o) => o.status === "placed" || o.status === "confirmed" || o.status === "packed")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const rows = queue.slice(0, 8);
  return (
    <Panel
      title={`Orders to fulfil${queue.length ? ` (${queue.length})` : ""}`}
      flush
      actions={
        <Link href="/admin/orders" className={`${linkCls} text-sm`}>
          View all orders
        </Link>
      }
    >
      {rows.length === 0 ? (
        <EmptyState icon={<PackageCheckIcon size={20} />} title="Nothing to fulfil">
          Every order is on its way or delivered. New orders will show up here.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((o) => {
            const next = nextStatus(o.status);
            return (
              <li
                key={o.id}
                onClick={() => router.push(adminOrderPath(o.id))}
                className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 hover:bg-[#f8f9fb]"
              >
                <div className="min-w-0 flex-1 basis-40">
                  <Link href={adminOrderPath(o.id)} onClick={(e) => e.stopPropagation()} className="text-sm font-semibold hover:underline">
                    {o.id}
                  </Link>
                  <p className="truncate text-xs text-steel">
                    {o.customer.name} · {o.items.reduce((s, i) => s + i.qty, 0)} items · {formatDate(o.createdAt, true)}
                  </p>
                </div>
                <span className="tabular text-sm font-medium">{aed(o.total)}</span>
                <StatusPill status={o.status} />
                {next && (
                  <button
                    type="button"
                    className={`${o.status === "placed" ? btnPrimary : btnSecondary} ${btnSm}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      catalog.updateOrderStatus(o.id, next);
                      showToast(`${o.id} is now ${ORDER_STATUS_LABEL[next].toLowerCase()}`);
                    }}
                  >
                    <CheckIcon size={13} /> {NEXT_ACTION[o.status]}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {queue.length > rows.length && (
        <p className="border-t border-line px-5 py-2.5 text-xs text-steel">
          Showing the {rows.length} oldest of {queue.length}. <Link href="/admin/orders" className={linkCls}>See the rest</Link>
        </p>
      )}
    </Panel>
  );
}

export function TopProducts({ orders, products }: { orders: Order[]; products: Product[] }) {
  const rows = topProducts(orders, 5);
  const max = Math.max(...rows.map((r) => r.revenue), 1);
  return (
    <Panel title="Top products by revenue">
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-steel">No sales in this period yet.</p>
      ) : (
        <ol className="space-y-4">
          {rows.map((r) => (
            <li key={r.productId} className="flex items-center gap-3">
              <ProductThumb product={products.find((p) => p.id === r.productId)} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <Link href={adminProductPath(r.productId)} className="truncate font-medium hover:underline">
                    {r.name}
                  </Link>
                  <span className="tabular shrink-0 font-semibold">{aed(r.revenue)}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eef0f2]">
                    <div className="h-full rounded-full bg-plate-red" style={{ width: `${(r.revenue / max) * 100}%` }} />
                  </div>
                  <span className="tabular w-14 text-right text-xs text-steel">{r.units} sold</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

export function LowStock({ products, settings }: { products: Product[]; settings: Settings }) {
  const rows = lowStockVariants(products, settings.lowStockThreshold);
  return (
    <Panel title={`Low stock (${settings.lowStockThreshold} or fewer)`} flush>
      {rows.length === 0 ? (
        <EmptyState icon={<CheckIcon size={20} />} title="Stock looks healthy">
          Every variant is above the low-stock threshold.
        </EmptyState>
      ) : (
        <ul className="max-h-96 divide-y divide-line overflow-y-auto">
          {rows.map(({ product, variant }) => (
            <li key={variant.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 text-sm">
              <ProductThumb product={product} flavour={variant.flavour} />
              <div className="min-w-0 flex-1 basis-36">
                <Link href={adminProductPath(product.id)} className="block truncate font-medium hover:underline">
                  {product.name}
                </Link>
                <p className="truncate text-xs text-steel">{variantLabel(variant)}</p>
              </div>
              <span
                className={`tabular rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  variant.stock === 0 ? "bg-[#fdebec] text-[#a31d24]" : "bg-[#fff4e0] text-[#8a5200]"
                }`}
              >
                {variant.stock === 0 ? "Out of stock" : `${variant.stock} left`}
              </span>
              <button
                type="button"
                className={`${btnSecondary} ${btnSm}`}
                onClick={() => {
                  catalog.setStock(product.id, variant.id, variant.stock + 20);
                  showToast(`Added 20 units of ${product.name}`);
                }}
              >
                Restock +20
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

const PAY_COLOR: Record<PaymentMethod, string> = {
  cod: "#2b3036",
  card: "#1f4fbf",
  tabby: "#f2c230",
};

export function PaymentMix({ orders }: { orders: Order[] }) {
  const counts: Record<PaymentMethod, number> = { cod: 0, card: 0, tabby: 0 };
  for (const o of orders) counts[o.payment] += 1;
  const total = orders.length;
  const methods = Object.keys(counts) as PaymentMethod[];
  return (
    <Panel title="Payment mix">
      {total === 0 ? (
        <p className="py-6 text-center text-sm text-steel">No orders in this period yet.</p>
      ) : (
        <>
          <div
            className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full"
            role="img"
            aria-label={methods.map((m) => `${PAYMENT_SHORT[m]} ${Math.round((counts[m] / total) * 100)}%`).join(", ")}
          >
            {methods.map((m) =>
              counts[m] ? <div key={m} className="h-full" style={{ width: `${(counts[m] / total) * 100}%`, background: PAY_COLOR[m] }} /> : null,
            )}
          </div>
          <ul className="mt-4 space-y-2.5 text-sm">
            {methods.map((m) => (
              <li key={m} className="flex items-center gap-2.5">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: PAY_COLOR[m] }} />
                <span className="flex-1">{PAYMENT_SHORT[m]}</span>
                <span className="tabular text-steel">{counts[m]} orders</span>
                <span className="tabular w-10 text-right font-semibold">{Math.round((counts[m] / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
