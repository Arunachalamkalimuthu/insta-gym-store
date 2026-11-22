"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Field, fieldInput } from "@/components/account/address-form";
import { isEmail, safeNext } from "@/components/account/helpers";
import { useAcc } from "@/components/account/strings";
import { AccountSkeleton, AuthFrame, FormAlert, PasswordField } from "@/components/account/ui";
import { btnPrimary, btnSecondary } from "@/components/shop/ui";
import { DEMO_CUSTOMER, logIn, useCurrentUser } from "@/lib/auth";
import { useHydrated } from "@/lib/store";

function LoginInner() {
  const { a } = useAcc();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace(next);
  }, [hydrated, user, next, router]);

  if (!hydrated || user) return <AccountSkeleton />;

  const finish = async (em: string, pw: string) => {
    setBusy(true);
    setFormError("");
    const r = await logIn(em, pw);
    if (!r.ok) {
      setFormError(r.reason);
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!isEmail(email)) errs.email = a("err.email");
    if (!password) errs.password = a("err.password");
    setErrors(errs);
    if (errs.email || errs.password) {
      document.getElementById(errs.email ? "login-email" : "login-password")?.focus();
      return;
    }
    void finish(email, password);
  };

  return (
    <AuthFrame title={a("login.title")} sub={a("login.sub")}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Field id="login-email" label={a("f.email")} error={errors.email}>
          <input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-err" : undefined}
            className={`${fieldInput} text-start`}
          />
        </Field>
        <Field id="login-password" label={a("f.password")} error={errors.password}>
          <PasswordField
            id="login-password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            invalid={!!errors.password}
            describedBy={errors.password ? "login-password-err" : undefined}
          />
        </Field>
        <button type="submit" disabled={busy} className={`${btnPrimary} min-h-12 w-full`}>
          {busy ? a("login.submitting") : a("login.submit")}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs uppercase text-steel" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        {a("login.or")}
        <span className="h-px flex-1 bg-line" />
      </div>

      <button type="button" disabled={busy} onClick={() => void finish(DEMO_CUSTOMER.email, DEMO_CUSTOMER.password)} className={`${btnSecondary} min-h-12 w-full`}>
        {a("login.demo")}
      </button>
      <p className="mt-2 text-center text-xs text-steel">{a("login.demoHint")}</p>

      <p className="mt-8 text-center text-sm text-steel">
        {a("login.noAccount")}{" "}
        <Link href={`/account/signup${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="inline-flex min-h-11 items-center font-semibold text-plate-red underline-offset-2 hover:underline">
          {a("login.create")}
        </Link>
      </p>
    </AuthFrame>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <LoginInner />
    </Suspense>
  );
}
