"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import {
  BoxIcon,
  CardIcon,
  CheckIcon,
  MailIcon,
  PackageCheckIcon,
  PhoneIcon,
  PinIcon,
  PrintIcon,
  ReceiptIcon,
  TruckIcon,
  WhatsAppIcon,
  XCircleIcon,
} from "@/components/admin/icons";
import { NEXT_ACTION, nextStatus } from "@/components/admin/dashboard-panels";
import { OrderInvoice } from "@/components/admin/order-invoice";
import { OrderLocation } from "@/components/admin/order-location";
import { ProductThumb } from "@/components/admin/product-thumb";
import { PAYMENT_LABEL, PaymentStatusPill, StatusPill } from "@/components/admin/status-pill";
import { showToast } from "@/components/admin/toast";
import { Breadcrumb, btnPrimary, btnSecondary, cardCls, Loading, PageHeader, Panel } from "@/components/admin/ui";
import { aed, formatDate, ORDER_STATUS_LABEL, vatIncluded } from "@/lib/format";
import { catalog, useDemoData, useHydrated } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";
import { adminProductPath } from "@/lib/routes";

const STATUS_ICON: Record<OrderStatus, ReactNode> = {
  placed: <ReceiptIcon size={14} />,
  confirmed: <CheckIcon size={14} />,
  packed: <BoxIcon size={14} />,
  "out-for-delivery": <TruckIcon size={14} />,
  delivered: <PackageCheckIcon size={14} />,
  cancelled: <XCircleIcon size={14} />,
};
const STATUS_TONE: Record<OrderStatus, string> = {
  placed: "bg-[#fff4e0] text-[#8a5200]",
  confirmed: "bg-[#e8effd] text-[#1a43a1]",
  packed: "bg-[#f1ebfb] text-[#5b34a3]",
  "out-for-delivery": "bg-[#e2f5f6] text-[#0f6b73]",
  delivered: "bg-[#e5f6ec] text-[#13693a]",
  cancelled: "bg-[#fdebec] text-[#a31d24]",
};

const contactBtn = `${btnSecondary} !h-8 !px-2.5 !text-[13px] flex-1 min-w-0`;

export function OrderDetail({ id }: { id: string }) {
  const hydrated = useHydrated();
  const { orders, products, settings } = useDemoData();
  if (!hydrated) return <Loading />;

  const o = orders.find((x) => x.id === id);
  if (!o) {
    return (
      <>
        <PageHeader title="Order not found" sub={`There is no order ${id}.`} actions={<Link href="/admin/orders" className={btnSecondary}>Back to orders</Link>} />
      </>
    );
  }

  const next = nextStatus(o.status);
  const closed = o.status === "delivered" || o.status === "cancelled";
  const digits = o.customer.phone.replace(/\D/g, "");
  const zone = settings.zones.find((z) => z.emirate === o.address.emirate);
  const eta = zone ? (o.deliverySpeed === "express" ? zone.expressEta : zone.standardEta) : null;
  const units = o.items.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      <div className="print:hidden">
        <Breadcrumb items={[{ label: "Orders", href: "/admin/orders" }, { label: o.id }]} />
        <PageHeader
          title={o.id}
          sub={`Placed ${formatDate(o.createdAt, true)}`}
          actions={
            <>
              <StatusPill status={o.status} />
              <button type="button" className={btnSecondary} onClick={() => window.print()}>
                <PrintIcon /> Print invoice
              </button>
            </>
          }
        />

        {!closed && (
          <div className={`${cardCls} mb-5 flex flex-wrap items-center gap-3 p-3 sm:px-4`}>
            {next && (
              <button
                type="button"
                className={btnPrimary}
                onClick={() => {
                  catalog.updateOrderStatus(o.id, next);
                  showToast(`${o.id} is now ${ORDER_STATUS_LABEL[next].toLowerCase()}`);
                }}
              >
                {NEXT_ACTION[o.status]}
              </button>
            )}
            {next && <span className="text-sm text-steel">Next step: {ORDER_STATUS_LABEL[next]}</span>}
            <div className="sm:ml-auto">
              <ConfirmInline
                label="Cancel order"
                message={o.paymentStatus === "paid" ? "Cancel this order and refund the payment?" : "Cancel this order?"}
                confirmLabel="Yes, cancel order"
                keepLabel="Keep order"
                onConfirm={() => {
                  catalog.updateOrderStatus(o.id, "cancelled", "Cancelled by admin");
                  showToast(`${o.id} cancelled`);
                }}
              />
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <Panel title={`Items (${units})`} flush>
              <ul className="divide-y divide-line">
                {o.items.map((i) => {
                  const p = products.find((x) => x.id === i.productId);
                  return (
                    <li key={i.variantId} className="flex items-center gap-4 px-5 py-4">
                      <ProductThumb product={p} flavour={i.variantLabel.split(" · ")[0]} size="size-16" />
                      <div className="min-w-0 flex-1">
                        {p ? (
                          <Link href={adminProductPath(p.id)} className="block truncate text-sm font-semibold hover:underline">
                            {i.name}
                          </Link>
                        ) : (
                          <p className="truncate text-sm font-semibold">{i.name}</p>
                        )}
                        <p className="text-xs text-steel">{i.variantLabel}</p>
                        <p className="tabular mt-1 text-xs text-steel">
                          {aed(i.price)} x {i.qty}
                        </p>
                      </div>
                      <p className="tabular shrink-0 text-sm font-semibold">{aed(i.price * i.qty)}</p>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            <Panel title="Payment summary">
              <dl className="tabular space-y-2 text-sm">
                <Row label={`Subtotal (${units} ${units === 1 ? "item" : "items"})`} value={aed(o.subtotal)} />
                {o.discount > 0 || o.couponCode ? (
                  <Row label={`Discount${o.couponCode ? ` (${o.couponCode})` : ""}`} value={`-${aed(o.discount)}`} accent />
                ) : null}
                <Row label={`Delivery (${o.deliverySpeed})`} value={o.deliveryFee ? aed(o.deliveryFee) : "Free"} />
                {o.codFee > 0 && <Row label="Cash on delivery fee" value={aed(o.codFee)} />}
                <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{aed(o.total)}</dd>
                </div>
                <Row label="VAT included (5%)" value={aed(vatIncluded(o.total))} muted />
              </dl>
            </Panel>

            <Panel title="Timeline">
              <ol>
                {[...o.timeline].reverse().map((t, i, arr) => (
                  <li key={i} className="relative flex gap-3 pb-5 text-sm last:pb-0">
                    {i < arr.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-line" />}
                    <span className={`relative grid size-8 shrink-0 place-items-center rounded-full ${STATUS_TONE[t.status]}`}>{STATUS_ICON[t.status]}</span>
                    <div className="pt-0.5">
                      <p className="font-medium">{ORDER_STATUS_LABEL[t.status]}</p>
                      <p className="text-xs text-steel">
                        {formatDate(t.at, true)}
                        {t.note ? ` · ${t.note}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
          </div>

          <div className="space-y-5">
            <Panel title="Customer">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f1f2f4] text-sm font-semibold text-steel">
                  {o.customer.name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{o.customer.name}</p>
                  <p className="tabular flex flex-wrap items-center gap-x-2 text-sm text-steel">
                    {o.customer.phone}
                    {o.customer.phoneVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e5f6ec] px-1.5 py-0.5 text-[11px] font-semibold text-[#13693a]">
                        <CheckIcon size={11} /> Phone verified
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-steel">{o.customer.email}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className={contactBtn}>
                  <span className="text-plate-green"><WhatsAppIcon /></span> WhatsApp
                </a>
                <a href={`tel:+${digits}`} className={contactBtn}>
                  <PhoneIcon size={14} /> Call
                </a>
                <a href={`mailto:${o.customer.email}`} className={contactBtn}>
                  <MailIcon size={14} /> Email
                </a>
              </div>
            </Panel>

            <Panel title="Delivery">
              <div className="flex gap-3">
                <span className="mt-0.5 text-steel"><PinIcon /></span>
                <address className="text-sm leading-relaxed not-italic">
                  {o.address.building}, {o.address.street}
                  <br />
                  {o.address.area}, {o.address.emirate}
                  {o.address.notes && <span className="mt-2 block text-steel">Note: {o.address.notes}</span>}
                </address>
              </div>
              <div className="mt-4 flex gap-3 border-t border-line pt-4 text-sm">
                <span className="mt-0.5 text-steel"><TruckIcon /></span>
                <p>
                  <span className="font-medium">{o.deliverySpeed === "express" ? "Express" : "Standard"} delivery</span>
                  {eta && <span className="block text-steel">{eta}</span>}
                </p>
              </div>
            </Panel>

            <OrderLocation order={o} />

            <Panel title="Payment">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-steel"><CardIcon /></span>
                <span className="flex-1 font-medium">{PAYMENT_LABEL[o.payment]}</span>
                <PaymentStatusPill status={o.paymentStatus} />
              </div>
              {o.payment === "cod" && o.paymentStatus === "pending" && (
                <p className="mt-3 rounded-lg bg-[#f6f7f9] px-3 py-2 text-sm text-steel">Collect {aed(o.total)} in cash when the order is delivered.</p>
              )}
            </Panel>
          </div>
        </div>
      </div>
      <OrderInvoice order={o} />
    </>
  );
}

function Row({ label, value, muted = false, accent = false }: { label: string; value: string; muted?: boolean; accent?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${muted ? "text-steel" : ""}`}>
      <dt className={muted ? "" : "text-steel"}>{label}</dt>
      <dd className={accent ? "text-[#13804a]" : ""}>{value}</dd>
    </div>
  );
}
