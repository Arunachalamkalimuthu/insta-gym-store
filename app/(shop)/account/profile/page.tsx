"use client";

import { useState } from "react";
import { Field, fieldInput } from "@/components/account/address-form";
import { fullPhone, isValidNational, normalizeNational } from "@/components/account/helpers";
import { NotVerifiedBadge, PhoneVerify, UaeMobileInput, VerifiedBadge } from "@/components/account/otp";
import { useOtpText } from "@/components/account/otp-strings";
import { useAcc } from "@/components/account/strings";
import { AccountShell, AccountSkeleton, FormAlert, PasswordField, SuccessNote, useRequireUser } from "@/components/account/ui";
import { btnPrimary, btnSecondary } from "@/components/shop/ui";
import { changePassword, changePhone, setPassword, updateProfile, type PublicUser } from "@/lib/auth";
import { phoneKey, startVerification, type RequestResult } from "@/lib/otp";

const card = "rounded-lg border border-line bg-white p-5 sm:p-6";
const textBtn = "inline-flex min-h-11 items-center text-sm font-semibold text-plate-red underline-offset-2 hover:underline";

function DetailsCard({ user }: { user: PublicUser }) {
  const { a } = useAcc();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    if (!name.trim()) {
      setError(a("err.name"));
      document.getElementById("pf-name")?.focus();
      return;
    }
    setError("");
    updateProfile(user.id, { name: name.trim() });
    setSaved(true);
  };

  return (
    <form onSubmit={submit} noValidate className={card}>
      <h2 className="mb-4 text-lg font-bold">{a("profile.details")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pf-name" label={a("f.name")} error={error}>
          <input
            id="pf-name"
            className={fieldInput}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? "pf-name-err" : undefined}
          />
        </Field>
        <Field id="pf-email" label={a("f.email")} hint={a("profile.emailNote")}>
          <input id="pf-email" className={`${fieldInput} bg-band text-start text-steel`} dir="ltr" value={user.email} readOnly aria-describedby="pf-email-hint" autoComplete="email" />
        </Field>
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

type PhoneStep = { kind: "view" } | { kind: "enter" } | { kind: "code"; phone: string; start: RequestResult };

/** The mobile number can only change (or be confirmed) with a one-time code. */
function PhoneCard({ user }: { user: PublicUser }) {
  const { a } = useAcc();
  const { o, authError } = useOtpText();
  const [step, setStep] = useState<PhoneStep>({ kind: "view" });
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  const verify = (phone: string) => {
    setFormError("");
    setSaved(false);
    setStep({ kind: "code", phone, start: startVerification(phone, "change-phone") });
  };

  const submitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidNational(draft)) {
      setError(a("err.phone"));
      document.getElementById("pf-new-phone")?.focus();
      return;
    }
    if (user.phoneVerified && phoneKey(draft) === phoneKey(user.phone)) {
      setError(o("pf.same"));
      document.getElementById("pf-new-phone")?.focus();
      return;
    }
    setError("");
    verify(fullPhone(draft));
  };

  const onVerified = (phone: string, ticket: string) => {
    const r = changePhone(user.id, phone, ticket);
    if (!r.ok) {
      setFormError(authError(r.code));
      setStep({ kind: "enter" });
      return;
    }
    setDraft("");
    setSaved(true);
    setStep({ kind: "view" });
  };

  return (
    <section className={card} aria-labelledby="pf-phone-title">
      <h2 id="pf-phone-title" className="mb-4 text-lg font-bold">
        {a("f.phone")}
      </h2>
      {formError && (
        <div className="mb-4">
          <FormAlert>{formError}</FormAlert>
        </div>
      )}

      {step.kind === "view" && (
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <bdi dir="ltr" className="tabular text-base font-semibold">
              {user.phone}
            </bdi>
            {user.phoneVerified ? <VerifiedBadge /> : <NotVerifiedBadge />}
          </div>
          <p className="mt-1 text-sm text-steel">{o("pf.phoneHint")}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {!user.phoneVerified && (
              <button type="button" className={`${btnPrimary} min-h-11`} onClick={() => verify(user.phone)}>
                {o("pf.verifyNow")}
              </button>
            )}
            <button
              type="button"
              className={textBtn}
              onClick={() => {
                setSaved(false);
                setFormError("");
                setStep({ kind: "enter" });
                requestAnimationFrame(() => document.getElementById("pf-new-phone")?.focus());
              }}
            >
              {o("pf.change")}
            </button>
            {saved && <SuccessNote>{o("pf.phoneSaved")}</SuccessNote>}
          </div>
        </>
      )}

      {step.kind === "enter" && (
        <form onSubmit={submitNew} noValidate className="max-w-md space-y-4">
          <Field id="pf-new-phone" label={o("pf.newNumber")} error={error} hint={o("otp.phoneHint")}>
            <UaeMobileInput
              id="pf-new-phone"
              value={draft}
              onChange={(raw) => {
                setDraft(normalizeNational(raw));
                if (error) setError("");
              }}
              invalid={!!error}
              describedBy={error ? "pf-new-phone-err" : "pf-new-phone-hint"}
            />
          </Field>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={`${btnPrimary} min-h-11`}>
              {o("pf.sendCode")}
            </button>
            <button
              type="button"
              className={`${btnSecondary} min-h-11`}
              onClick={() => {
                setError("");
                setFormError("");
                setStep({ kind: "view" });
              }}
            >
              {o("pf.cancel")}
            </button>
          </div>
        </form>
      )}

      {step.kind === "code" && (
        <div className="max-w-md">
          <PhoneVerify
            phone={step.phone}
            purpose="change-phone"
            start={step.start}
            onVerified={(ticket) => onVerified(step.phone, ticket)}
            onChangeNumber={() => setStep({ kind: "enter" })}
            idPrefix="pf-otp"
          />
          <button type="button" className={`${textBtn} mt-2`} onClick={() => setStep({ kind: "view" })}>
            {o("pf.cancel")}
          </button>
        </div>
      )}
    </section>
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

/** For accounts created with a mobile code only: lets them add a password for email sign-in. */
function AddPasswordCard({ user, onAdded }: { user: PublicUser; onAdded: () => void }) {
  const { a } = useAcc();
  const { o } = useOtpText();
  const [next, setNext] = useState("");
  const [conf, setConf] = useState("");
  const [errors, setErrors] = useState<{ next?: string; conf?: string }>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const errs: typeof errors = {};
    if (next.length < 8) errs.next = a("err.passwordShort");
    if (conf !== next || !conf) errs.conf = a("err.confirm");
    setErrors(errs);
    const first = (["next", "conf"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`apw-${first}`)?.focus();
      return;
    }
    setBusy(true);
    const r = await setPassword(user.id, next);
    setBusy(false);
    if (!r.ok) {
      setFormError(r.reason);
      return;
    }
    // The account now has a password, so the page swaps this card for PasswordCard.
    onAdded();
  };

  return (
    <form onSubmit={submit} noValidate className={card}>
      <h2 className="text-lg font-bold">{o("pf.addPassword")}</h2>
      <p className="mb-4 mt-1 text-sm text-steel">{o("pf.addPasswordBody")}</p>
      <div className="grid max-w-md gap-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Field id="apw-next" label={a("profile.new")} error={errors.next}>
          <PasswordField id="apw-next" value={next} onChange={setNext} autoComplete="new-password" invalid={!!errors.next} describedBy={errors.next ? "apw-next-err" : undefined} />
        </Field>
        <Field id="apw-conf" label={a("profile.confirmNew")} error={errors.conf}>
          <PasswordField id="apw-conf" value={conf} onChange={setConf} autoComplete="new-password" invalid={!!errors.conf} describedBy={errors.conf ? "apw-conf-err" : undefined} />
        </Field>
      </div>
      <div className="mt-5">
        <button type="submit" disabled={busy} className={`${btnPrimary} min-h-12`}>
          {busy ? a("common.saving") : o("pf.addPasswordSubmit")}
        </button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { a } = useAcc();
  const { o } = useOtpText();
  const user = useRequireUser();
  const [added, setAdded] = useState(false);
  if (!user) return <AccountSkeleton />;
  return (
    <AccountShell title={a("profile.title")} sub={a("profile.sub")}>
      <div className="space-y-6">
        <DetailsCard user={user} />
        <PhoneCard user={user} />
        {user.hasPassword ? (
          <div className="space-y-3">
            {added && <SuccessNote>{o("pf.passwordAdded")}</SuccessNote>}
            <PasswordCard user={user} />
          </div>
        ) : (
          <AddPasswordCard user={user} onAdded={() => setAdded(true)} />
        )}
      </div>
    </AccountShell>
  );
}
