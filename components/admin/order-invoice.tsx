import { Logo } from "@/components/brand/logo";
import { aed, formatDate, VAT_RATE, vatIncluded } from "@/lib/format";
import type { Order } from "@/lib/types";
import { PAYMENT_LABEL } from "./status-pill";

const cell = "px-2 py-1.5";

/** Print-only tax invoice. Hidden on screen, shown by the print stylesheet. */
export function OrderInvoice({ order: o }: { order: Order }) {
  const vat = vatIncluded(o.total);
  const net = Math.round((o.total - vat) * 100) / 100;
  const address = [o.address.building, o.address.street, o.address.area, o.address.emirate].filter(Boolean).join(", ");
  return (
    <div className="hidden bg-white p-2 text-[12px] leading-snug text-black print:block">
      <div className="flex items-start justify-between gap-6 border-b-2 border-black pb-4">
        <div>
          <Logo className="h-12 w-auto" />
          <p className="mt-2 font-semibold">Insta Gym Sports Nutrition LLC</p>
          <p>Dubai, United Arab Emirates</p>
          <p>
            Tax registration number (TRN): <span className="font-semibold">100XXXXXXXXXXXX</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tracking-tight">Tax invoice</p>
          <table className="mt-2 ml-auto text-left">
            <tbody>
              <tr>
                <td className="pr-4 text-gray-600">Invoice no.</td>
                <td className="font-semibold">{o.id}</td>
              </tr>
              <tr>
                <td className="pr-4 text-gray-600">Invoice date</td>
                <td>{formatDate(o.createdAt)}</td>
              </tr>
              <tr>
                <td className="pr-4 text-gray-600">Payment</td>
                <td>
                  {PAYMENT_LABEL[o.payment]}, {o.paymentStatus}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="my-5 grid grid-cols-2 gap-6">
        <div>
          <p className="mb-1 text-[11px] font-bold tracking-wide text-gray-600 uppercase">Bill to</p>
          <p className="font-semibold">{o.customer.name}</p>
          <p>{o.customer.phone}</p>
          <p>{o.customer.email}</p>
        </div>
        <div>
          <p className="mb-1 text-[11px] font-bold tracking-wide text-gray-600 uppercase">Ship to</p>
          <p className="font-semibold">{o.customer.name}</p>
          <p>{address}</p>
          {o.address.notes && <p className="text-gray-600">Note: {o.address.notes}</p>}
          <p className="text-gray-600">{o.deliverySpeed === "express" ? "Express" : "Standard"} delivery</p>
        </div>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y border-black text-left">
            <th className={cell}>#</th>
            <th className={cell}>Description</th>
            <th className={`${cell} text-right`}>Qty</th>
            <th className={`${cell} text-right`}>Unit price</th>
            <th className={`${cell} text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {o.items.map((i, n) => (
            <tr key={i.variantId} className="border-b border-gray-300">
              <td className={cell}>{n + 1}</td>
              <td className={cell}>
                {i.name}
                <span className="block text-[11px] text-gray-600">{i.variantLabel}</span>
              </td>
              <td className={`${cell} text-right`}>{i.qty}</td>
              <td className={`${cell} text-right`}>{aed(i.price)}</td>
              <td className={`${cell} text-right`}>{aed(i.price * i.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-[11px] text-gray-600">Unit prices and amounts include 5% VAT.</p>

      <div className="mt-4 grid grid-cols-2 gap-6">
        <table className="h-fit w-full border-collapse text-[11px]">
          <caption className="mb-1 text-left text-[11px] font-bold tracking-wide text-gray-600 uppercase">VAT breakdown</caption>
          <thead>
            <tr className="border-y border-black text-left">
              <th className={cell}>Rate</th>
              <th className={`${cell} text-right`}>Taxable amount</th>
              <th className={`${cell} text-right`}>VAT</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-300">
              <td className={cell}>Standard {Math.round(VAT_RATE * 100)}%</td>
              <td className={`${cell} text-right`}>{aed(net)}</td>
              <td className={`${cell} text-right`}>{aed(vat)}</td>
            </tr>
          </tbody>
        </table>
        <table className="w-full">
          <tbody>
            <tr>
              <td className={cell}>Subtotal</td>
              <td className={`${cell} text-right`}>{aed(o.subtotal)}</td>
            </tr>
            {o.discount > 0 && (
              <tr>
                <td className={cell}>Discount {o.couponCode ? `(${o.couponCode})` : ""}</td>
                <td className={`${cell} text-right`}>-{aed(o.discount)}</td>
              </tr>
            )}
            <tr>
              <td className={cell}>Delivery ({o.deliverySpeed})</td>
              <td className={`${cell} text-right`}>{o.deliveryFee ? aed(o.deliveryFee) : "Free"}</td>
            </tr>
            {o.codFee > 0 && (
              <tr>
                <td className={cell}>Cash on delivery fee</td>
                <td className={`${cell} text-right`}>{aed(o.codFee)}</td>
              </tr>
            )}
            <tr className="border-t border-black">
              <td className={cell}>Amount excluding VAT</td>
              <td className={`${cell} text-right`}>{aed(net)}</td>
            </tr>
            <tr>
              <td className={cell}>VAT 5%</td>
              <td className={`${cell} text-right`}>{aed(vat)}</td>
            </tr>
            <tr className="border-t-2 border-black text-sm font-bold">
              <td className={cell}>Total (AED, VAT inclusive)</td>
              <td className={`${cell} text-right`}>{aed(o.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-10 border-t border-gray-400 pt-3 text-[11px] text-gray-600">
        <p>Thank you for shopping with Insta Gym. Prices include 5% VAT.</p>
        <p>This is a computer-generated tax invoice and does not need a signature.</p>
      </div>
    </div>
  );
}
