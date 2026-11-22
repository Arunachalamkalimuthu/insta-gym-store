"use client";

import { useState } from "react";
import { Field, fieldInput } from "@/components/account/address-form";
import { fullPhone, isValidNational, normalizeNational } from "@/components/account/helpers";
import { useAcc } from "@/components/account/strings";
import { AccountShell, AccountSkeleton, FormAlert, PasswordField, SuccessNote, useRequireUser } from "@/components/account/ui";
import { btnPrimary } from "@/components/shop/ui";
import { changePassword, updateProfile, type PublicUser } from "@/lib/auth";

const card = "rounded-lg border border-line bg-white p-5 sm:p-6";

function DetailsCard({ user }: { user: PublicUser }) {
  const { a } = useAcc();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(normalizeNational(user.phone));
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [saved, setSaved] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = a("err.name");
    if (!isValidNational(phone)) errs.phone = a("err.phone");
    setErrors(errs);
    setSaved(false);
    if (errs.name || errs.phone) {
      document.getElementById(errs.name ? "pf-name" : "pf-phone")?.focus();
      return;
    }
    updateProfile(user.id, { name: name.trim(), phone: fullPhone(phone) });
    setSaved(true);
  };

  return (
    <form onSubmit={submit} noValidate className={card}>
      <h2 className="mb-4 text-lg font-bold">{a("profile.details")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pf-name" label={a("f.name")} error={errors.name}>
          <input id="pf-name" className={fieldInput} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "pf-name-err" : undefined} />
        </Field>
        <Field id="pf-phone" label={a("f.phone")} error={errors.phone}>
          <div className="flex" dir="ltr">
            <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-medium text-steel">+971</span>
            <input id="pf-phone" className={`${fieldInput} !rounded-s-none`} type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(normalizeNational(e.target.value))} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "pf-phone-err" : undefined} />
          </div>
        </Field>
        <div className="sm:col-span-2">
          <Field id="pf-email" label={a("f.email")} hint={a("profile.emailNote")}>
            <input id="pf-email" className={`${fieldInput} bg-band text-steel text-start`} dir="ltr" value={user.email} readOnly aria-describedby="pf-email-hint" autoComplete="email" />
          </Field>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className={`${btnPrimary} min-h-12`}>
          {a("common.save")}
        </button>
        {saved && <SuccessNote>{a("profile.saved")}</SuccessNote>}
      </div>
    </form>
  );
}

function PasswordCard({ user }: { user: PublicUser }) {
  const { a } = useAcc();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [conf, setConf] = useState("");
  const [errors, setErrors] = useState<{ cur?: string; next?: string; conf?: string }>({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDone(false);
    setFormError("");
    const errs: typeof errors = {};
    if (!cur) errs.cur = a("err.password");
    if (next.length < 8) errs.next = a("err.passwordShort");
    if (conf !== next || !conf) errs.conf = a("err.confirm");
    setErrors(errs);
    const first = (["cur", "next", "conf"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`pw-${first}`)?.focus();
      return;
    }
    setBusy(true);
    const r = await changePassword(user.id, cur, next);
    setBusy(false);
    if (!r.ok) {
      setFormError(r.reason);
      return;
    }
    setCur("");
    setNext("");
    setConf("");
    setDone(true);
  };

  return (
    <form onSubmit={submit} noValidate className={card}>
      <h2 className="mb-4 text-lg font-bold">{a("profile.password")}</h2>
      <div className="grid max-w-md gap-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Field id="pw-cur" label={a("profile.current")} error={errors.cur}>
          <PasswordField id="pw-cur" value={cur} onChange={setCur} autoComplete="current-password" invalid={!!errors.cur} describedBy={errors.cur ? "pw-cur-err" : undefined} />
        </Field>
        <Field id="pw-next" label={a("profile.new")} error={errors.next}>
          <PasswordField id="pw-next" value={next} onChange={setNext} autoComplete="new-password" invalid={!!errors.next} describedBy={errors.next ? "pw-next-err" : undefined} />
        </Field>
        <Field id="pw-conf" label={a("profile.confirmNew")} error={errors.conf}>
          <PasswordField id="pw-conf" value={conf} onChange={setConf} autoComplete="new-password" invalid={!!errors.conf} describedBy={errors.conf ? "pw-conf-err" : undefined} />
        </Field>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={`${btnPrimary} min-h-12`}>
          {busy ? a("common.saving") : a("profile.updatePassword")}
        </button>
        {done && <SuccessNote>{a("profile.passwordSaved")}</SuccessNote>}
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { a } = useAcc();
  const user = useRequireUser();
  if (!user) return <AccountSkeleton />;
  return (
    <AccountShell title={a("profile.title")} sub={a("profile.sub")}>
      <div className="space-y-6">
        <DetailsCard user={user} />
        <PasswordCard user={user} />
      </div>
    </AccountShell>
  );
}
