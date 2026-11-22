"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Field, fieldInput } from "@/components/account/address-form";
import { fullPhone, isEmail, isValidNational, normalizeNational, safeNext } from "@/components/account/helpers";
import { PhoneVerify, UaeMobileInput } from "@/components/account/otp";
import { useOtpText } from "@/components/account/otp-strings";
import { useAcc } from "@/components/account/strings";
import { AccountSkeleton, AuthFrame, FormAlert, PasswordField } from "@/components/account/ui";
import { btnPrimary, btnSecondary } from "@/components/shop/ui";
import { DEMO_CUSTOMER, logIn, logInWithPhone, signUpWithPhone, useCurrentUser } from "@/lib/auth";
import { startVerification, type RequestResult } from "@/lib/otp";
import { useHydrated } from "@/lib/store";

type Tab = "mobile" | "email";
const TABS: Tab[] = ["mobile", "email"];

/** Sign in with a code sent to the customer's mobile. Unknown numbers can finish a passwordless account. */
function MobileSignIn() {
  const { a } = useAcc();
  const { o, authError } = useOtpText();
  const [step, setStep] = useState<{ kind: "phone" } | { kind: "code"; start: RequestResult } | { kind: "create"; ticket: string }>({ kind: "phone" });
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [formError, setFormError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; terms?: string }>({});
  const full = fullPhone(phone);

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!isValidNational(phone)) {
      setPhoneError(a("err.phone"));
      document.getElementById("li-phone")?.focus();
      return;
    }
    setPhoneError("");
    setStep({ kind: "code", start: startVerification(full, "login") });
  };

  const onVerified = (ticket: string) => {
    const r = logInWithPhone(full, ticket);
    if (r.ok) return; // the page redirects once someone is signed in
    if (r.code === "no-account") {
      setStep({ kind: "create", ticket });
      return;
    }
    setFormError(authError(r.code));
    setStep({ kind: "phone" });
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (step.kind !== "create") return;
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = a("err.name");
    if (!isEmail(email)) errs.email = a("err.email");
    if (!terms) errs.terms = a("err.terms");
    setErrors(errs);
    const first = (["name", "email", "terms"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`li-${first}`)?.focus();
      return;
    }
    const r = signUpWithPhone({ name, email, phone: full, ticket: step.ticket });
    if (r.ok) return;
    setFormError(authError(r.code));
    if (r.code === "verification-expired" || r.code === "phone-taken") setStep({ kind: "phone" });
    else if (r.code === "email-taken") document.getElementById("li-email")?.focus();
  };

  if (step.kind === "code") {
    return (
      <div>
        {formError && <FormAlert>{formError}</FormAlert>}
        <PhoneVerify phone={full} purpose="login" start={step.start} onVerified={onVerified} onChangeNumber={() => setStep({ kind: "phone" })} idPrefix="li-otp" />
      </div>
    );
  }

  if (step.kind === "create") {
    return (
      <form onSubmit={create} noValidate className="space-y-4">
        <div>
          <h2 className="text-lg font-bold">{o("li.createTitle")}</h2>
          <p className="mt-1 text-sm text-steel">
            {o("li.createBody")}{" "}
            <bdi dir="ltr" className="whitespace-nowrap font-semibold text-iron">
              {full}
            </bdi>
          </p>
        </div>
        {formError && <FormAlert>{formError}</FormAlert>}
        <Field id="li-name" label={a("f.name")} error={errors.name}>
          <input
            id="li-name"
            className={fieldInput}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "li-name-err" : undefined}
          />
        </Field>
        <Field id="li-email" label={a("f.email")} error={errors.email}>
          <input
            id="li-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "li-email-err" : undefined}
            className={`${fieldInput} text-start`}
          />
        </Field>
        <div>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm">
            <input
              id="li-terms"
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-plate-red"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              aria-invalid={!!errors.terms}
              aria-describedby={errors.terms ? "li-terms-err" : undefined}
            />
            {a("signup.terms")}
          </label>
          {errors.terms && (
            <p id="li-terms-err" role="alert" className="text-xs font-medium text-plate-red-dark">
              {errors.terms}
            </p>
          )}
        </div>
        <button type="submit" className={`${btnPrimary} min-h-12 w-full`}>
          {o("li.createSubmit")}
        </button>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setStep({ kind: "phone" });
          }}
          className="inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-plate-red underline-offset-2 hover:underline"
        >
          {o("li.useOther")}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} noValidate className="space-y-4">
      {formError && <FormAlert>{formError}</FormAlert>}
      <Field id="li-phone" label={a("f.phone")} error={phoneError} hint={o("li.mobileHint")}>
        <UaeMobileInput
          id="li-phone"
          value={phone}
          onChange={(raw) => {
            setPhone(normalizeNational(raw));
            if (phoneError) setPhoneError("");
          }}
          invalid={!!phoneError}
          describedBy={phoneError ? "li-phone-err" : "li-phone-hint"}
        />
      </Field>
      <button type="submit" className={`${btnPrimary} min-h-12 w-full`}>
        {o("li.sendCode")}
      </button>
    </form>
  );
}

function EmailSignIn({ busy, finish, formError }: { busy: boolean; finish: (email: string, password: string) => void; formError: string }) {
  const { a } = useAcc();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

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
    finish(email, password);
  };

  return (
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
  );
}

function LoginInner() {
  const { a } = useAcc();
  const { o, authError } = useOtpText();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const [tab, setTab] = useState<Tab>("mobile");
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
      setFormError(authError(r.code));
      setBusy(false);
    }
  };

  const pick = (t: Tab, focus = false) => {
    setTab(t);
    setFormError("");
    if (focus) document.getElementById(`login-tab-${t}`)?.focus();
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      pick(TABS[(i + 1) % TABS.length], true);
    } else if (e.key === "Home") {
      e.preventDefault();
      pick(TABS[0], true);
    } else if (e.key === "End") {
      e.preventDefault();
      pick(TABS[TABS.length - 1], true);
    }
  };

  return (
    <AuthFrame title={a("login.title")} sub={a("login.sub")}>
      <div role="tablist" aria-label={o("li.tabs")} className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-band p-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`login-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`login-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => pick(t)}
            onKeyDown={onTabKey}
            className={`min-h-11 rounded-md px-3 text-sm font-semibold transition-colors ${tab === t ? "bg-white text-iron shadow-[0_1px_2px_rgba(16,24,40,0.12)]" : "text-steel hover:text-iron"}`}
          >
            {o(t === "mobile" ? "li.tab.mobile" : "li.tab.email")}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="login-panel-mobile" aria-labelledby="login-tab-mobile" hidden={tab !== "mobile"}>
        <MobileSignIn />
      </div>
      <div role="tabpanel" id="login-panel-email" aria-labelledby="login-tab-email" hidden={tab !== "email"}>
        <EmailSignIn busy={busy} finish={(em, pw) => void finish(em, pw)} formError={formError} />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs uppercase text-steel" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        {a("login.or")}
        <span className="h-px flex-1 bg-line" />
      </div>

      <button type="button" disabled={busy} onClick={() => void finish(DEMO_CUSTOMER.email, DEMO_CUSTOMER.password)} className={`${btnSecondary} min-h-12 w-full`}>
        {a("login.demo")}
      </button>
      <p className="mt-2 text-center text-xs text-steel">{a("login.demoHint")}</p>
      {tab === "mobile" && formError && (
        <div className="mt-3">
          <FormAlert>{formError}</FormAlert>
        </div>
      )}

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
