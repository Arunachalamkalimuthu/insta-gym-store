"use client";

import { useState } from "react";
import { AddressForm } from "@/components/account/address-form";
import { addressLines, emptyAddress, fromSaved, normalizeNational, toSaved, validateAddress, type AddressErrors, type AddressValues } from "@/components/account/helpers";
import { useLoc } from "@/components/account/location-strings";
import { useAcc, type AccKey } from "@/components/account/strings";
import { AccountShell, AccountSkeleton, EmptyPanel, useRequireUser } from "@/components/account/ui";
import { CloseIcon, PinIcon, PlusIcon } from "@/components/shop/icons";
import { Sheet } from "@/components/shop/sheet";
import { btnPrimary, btnSecondary } from "@/components/shop/ui";
import { deleteAddress, saveAddress, setDefaultAddress, type SavedAddress } from "@/lib/auth";
import { googleMapsUrl } from "@/lib/geo";

export default function AddressesPage() {
  const { a } = useAcc();
  const { m } = useLoc();
  const user = useRequireUser();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();
  const [values, setValues] = useState<AddressValues>(emptyAddress());
  const [errors, setErrors] = useState<AddressErrors>({});
  const [confirmId, setConfirmId] = useState<string | null>(null);
  if (!user) return <AccountSkeleton />;

  const openNew = () => {
    setEditId(undefined);
    setValues(emptyAddress({ name: user.name, phone: normalizeNational(user.phone), isDefault: user.addresses.length === 0 }));
    setErrors({});
    setOpen(true);
  };
  const openEdit = (s: SavedAddress) => {
    setEditId(s.id);
    setValues(fromSaved(s));
    setErrors({});
    setOpen(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateAddress(values, a);
    setErrors(errs);
    const first = (["name", "phone", "area", "street", "building"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`addr-${first}`)?.focus();
      return;
    }
    saveAddress(user.id, toSaved(values, editId));
    setOpen(false);
  };

  return (
    <AccountShell
      title={a("addr.title")}
      sub={a("addr.sub")}
      actions={
        user.addresses.length > 0 ? (
          <button type="button" onClick={openNew} className={`${btnPrimary} min-h-11 !py-2`}>
            <PlusIcon className="size-4" />
            {a("addr.add")}
          </button>
        ) : undefined
      }
    >
      {user.addresses.length === 0 ? (
        <EmptyPanel title={a("addr.empty")} body={a("addr.emptyBody")}>
          <button type="button" onClick={openNew} className={btnPrimary}>
            <PlusIcon className="size-4" />
            {a("addr.add")}
          </button>
        </EmptyPanel>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {user.addresses.map((s) => (
            <li key={s.id} className={`flex flex-col rounded-lg border bg-white p-5 ${s.isDefault ? "border-iron" : "border-line"}`}>
              <div className="flex items-center gap-2">
                <PinIcon className="size-4 text-steel" />
                <h2 className="font-bold">{a(`af.${s.label}` as AccKey)}</h2>
                {s.isDefault && <span className="rounded-full bg-iron px-2 py-0.5 text-xs font-semibold text-white">{a("addr.default")}</span>}
              </div>
              <address className="mt-3 flex-1 text-sm not-italic leading-relaxed text-steel">
                <span className="block font-semibold text-iron">{s.name}</span>
                {addressLines(s).map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
                <span className="tabular mt-1 block" dir="ltr">
                  {s.phone}
                </span>
              </address>
              {s.location && (
                <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-plate-green">
                    <PinIcon className="size-4" />
                    {m("map.pinnedOnMap")}
                  </span>
                  <a
                    href={googleMapsUrl(s.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center font-semibold text-plate-red underline-offset-2 hover:underline"
                  >
                    {m("map.view")}
                    <span className="sr-only"> ({m("map.newTab")})</span>
                  </a>
                </p>
              )}
              {confirmId === s.id ? (
                <div role="alertdialog" aria-label={a("addr.confirmDelete")} className="mt-4 rounded-md bg-[#fdf0f0] p-3">
                  <p className="text-sm font-semibold text-plate-red-dark">{a("addr.confirmDelete")}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        deleteAddress(user.id, s.id);
                        setConfirmId(null);
                      }}
                      className="min-h-11 rounded-md bg-plate-red px-4 text-sm font-semibold text-white hover:bg-plate-red-dark"
                    >
                      {a("addr.confirmYes")}
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)} className="min-h-11 rounded-md border border-[#cfd3d8] bg-white px-4 text-sm font-semibold">
                      {a("addr.keep")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap gap-x-1 border-t border-line pt-2 text-sm font-semibold">
                  <button type="button" onClick={() => openEdit(s)} className="min-h-11 rounded px-2 hover:text-plate-red">
                    {a("addr.edit")}
                  </button>
                  <button type="button" onClick={() => setConfirmId(s.id)} className="min-h-11 rounded px-2 hover:text-plate-red">
                    {a("addr.delete")}
                  </button>
                  {!s.isDefault && (
                    <button type="button" onClick={() => setDefaultAddress(user.id, s.id)} className="min-h-11 rounded px-2 text-steel hover:text-iron">
                      {a("addr.setDefault")}
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} label={editId ? a("addr.sheetEdit") : a("addr.sheetNew")}>
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="text-lg font-bold">{editId ? a("addr.sheetEdit") : a("addr.sheetNew")}</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label={a("addr.close")} className="grid size-11 place-items-center rounded-full hover:bg-band">
              <CloseIcon className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {open && <AddressForm value={values} onChange={setValues} errors={errors} idPrefix="addr-" />}
          </div>
          <div className="flex gap-3 border-t border-line px-5 py-3">
            <button type="button" onClick={() => setOpen(false)} className={`${btnSecondary} min-h-12 flex-1`}>
              {a("common.cancel")}
            </button>
            <button type="submit" className={`${btnPrimary} min-h-12 flex-1`}>
              {a("addr.saveAddress")}
            </button>
          </div>
        </form>
      </Sheet>
    </AccountShell>
  );
}
