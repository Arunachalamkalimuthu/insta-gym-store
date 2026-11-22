"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Field, fieldInput } from "@/components/account/address-form";
import { isEmail, isValidNational, fullPhone, normalizeNational, safeNext } from "@/components/account/helpers";
import { useAcc } from "@/components/account/strings";
import { AccountSkeleton, AuthFrame, FormAlert, PasswordField } from "@/components/account/ui";
import { btnPrimary } from "@/components/shop/ui";
import { signUp, useCurrentUser } from "@/lib/auth";
import { useHydrated } from "@/lib/store";

function strength(pw: string): 0 | 1 | 2 | 3 {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  else if (pw.length >= 12) s++;
  return Math.max(1, s) as 1 | 2 | 3;
}

type Errs = Partial<Record<"name" | "email" | "phone" | "password" | "confirm" | "terms", string>>;

function SignupInner() {
  const { a } = useAcc();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errs>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace(next);
  }, [hydrated, user, next, router]);

  if (!hydrated || user) return <AccountSkeleton />;

  const s = strength(password);
  const meter = [
    ["", ""],
    ["signup.weak", "bg-plate-red"],
    ["signup.fair", "bg-plate-yellow"],
    ["signup.strong", "bg-plate-green"],
  ] as const;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errs = {};
    if (!name.trim()) errs.name = a("err.name");
    if (!isEmail(email)) errs.email = a("err.email");
    if (!isValidNational(phone)) errs.phone = a("err.phone");
    if (password.length < 8) errs.password = a("err.passwordShort");
    if (confirm !== password || !confirm) errs.confirm = a("err.confirm");
    if (!terms) errs.terms = a("err.terms");
    setErrors(errs);
    const first = (["name", "email", "phone", "password", "confirm", "terms"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`su-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setFormError("");
    const r = await signUp({ name, email, phone: fullPhone(phone), password });
    if (!r.ok) {
      setFormError(r.reason);
      setBusy(false);
    }
  };

  const bind = (k: keyof Errs) => ({
    id: `su-${k}`,
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `su-${k}-err` : undefined,
  });

  return (
    <AuthFrame title={a("signup.title")} sub={a("signup.sub")}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <FormAlert>
            {formError}{" "}
            <Link href={`/account/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="underline">
              {a("signup.signIn")}
            </Link>
          </FormAlert>
        )}
        <Field id="su-name" label={a("f.name")} error={errors.name}>
          <input {...bind("name")} className={fieldInput} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field id="su-email" label={a("f.email")} error={errors.email}>
          <input {...bind("email")} className={`${fieldInput} text-start`} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="su-phone" label={a("f.phone")} error={errors.phone}>
          <div className="flex" dir="ltr">
            <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-medium text-steel">+971</span>
            <input {...bind("phone")} className={`${fieldInput} !rounded-s-none`} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="50 123 4567" value={phone} onChange={(e) => setPhone(normalizeNational(e.target.value))} />
          </div>
        </Field>
        <div>
          <Field id="su-password" label={a("f.password")} error={errors.password}>
            <PasswordField id="su-password" value={password} onChange={setPassword} autoComplete="new-password" invalid={!!errors.password} describedBy={errors.password ? "su-password-err su-pw-hint" : "su-pw-hint"} />
          </Field>
          <div className="mt-2 flex items-center gap-3" role="status">
            <div className="flex flex-1 gap-1" aria-hidden="true">
              {[1, 2, 3].map((i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= s ? meter[s][1] : "bg-line"}`} />
              ))}
            </div>
            <span className="w-16 text-xs font-semibold text-steel">
              <span className="sr-only">{a("signup.strength")}: </span>
              {s ? a(meter[s][0]) : ""}
            </span>
          </div>
          <p id="su-pw-hint" className="mt-1 text-xs text-steel">
            {a("signup.hint")}
          </p>
        </div>
        <Field id="su-confirm" label={a("f.confirm")} error={errors.confirm}>
          <PasswordField id="su-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" invalid={!!errors.confirm} describedBy={errors.confirm ? "su-confirm-err" : undefined} />
        </Field>
        <div>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm">
            <input {...bind("terms")} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-plate-red" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            {a("signup.terms")}
          </label>
          {errors.terms && (
            <p id="su-terms-err" role="alert" className="text-xs font-medium text-plate-red-dark">
              {errors.terms}
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className={`${btnPrimary} min-h-12 w-full`}>
          {busy ? a("signup.submitting") : a("signup.submit")}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-steel">
        {a("signup.have")}{" "}
        <Link href={`/account/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="inline-flex min-h-11 items-center font-semibold text-plate-red underline-offset-2 hover:underline">
          {a("signup.signIn")}
        </Link>
      </p>
    </AuthFrame>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <SignupInner />
    </Suspense>
  );
}
