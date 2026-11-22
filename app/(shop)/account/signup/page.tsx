"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AddressForm, Field, fieldInput } from "@/components/account/address-form";
import {
  emptyAddress,
  fullPhone,
  isEmail,
  isValidNational,
  normalizeNational,
  safeNext,
  toSaved,
  validateAddress,
  type AddressErrors,
  type AddressValues,
} from "@/components/account/helpers";
import { PhoneVerify, UaeMobileInput } from "@/components/account/otp";
import { useOtpText } from "@/components/account/otp-strings";
import { useAcc } from "@/components/account/strings";
import { AccountSkeleton, AuthFrame, FormAlert, PasswordField } from "@/components/account/ui";
import { CheckIcon } from "@/components/shop/icons";
import { btnPrimary, btnSecondary } from "@/components/shop/ui";
import { findUserByPhone, isEmailTaken, saveAddress, signUp, useCurrentUser } from "@/lib/auth";
import { startVerification, type RequestResult } from "@/lib/otp";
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
type Step = { kind: "details" } | { kind: "verify"; start: RequestResult } | { kind: "creating" } | { kind: "address" };

function Steps({ current }: { current: 0 | 1 | 2 }) {
  const { o } = useOtpText();
  const labels = [o("su.step.details"), o("su.step.verify"), o("su.step.address")];
  return (
    <ol aria-label={o("su.steps")} className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
      {labels.map((label, i) => (
        <li key={label} aria-current={i === current ? "step" : undefined} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="h-px w-4 bg-[#cfd3d8] sm:w-8" />}
          <span
            aria-hidden="true"
            className={`tabular grid size-6 place-items-center rounded-full text-xs ${i < current ? "bg-plate-green text-white" : i === current ? "bg-iron text-white" : "bg-band text-steel"}`}
          >
            {i < current ? <CheckIcon className="size-3.5" /> : i + 1}
          </span>
          <span className={i === current ? "text-iron" : "text-steel"}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

function SignupInner() {
  const { a } = useAcc();
  const { o, authError } = useOtpText();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const [step, setStep] = useState<Step>({ kind: "details" });
  const [name, setName] = useState("");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errs>({});
  const [formError, setFormError] = useState("");
  const [addr, setAddr] = useState<AddressValues>(() => emptyAddress({ isDefault: true }));
  const [addrErrors, setAddrErrors] = useState<AddressErrors>({});

  // Someone already signed in has nothing to do here. Once the steps start, the new account
  // is signed in on purpose, so only redirect from the first step.
  useEffect(() => {
    if (hydrated && user && step.kind === "details") router.replace(next);
  }, [hydrated, user, step.kind, next, router]);

  if (!hydrated || (user && step.kind === "details")) return <AccountSkeleton />;

  const s = strength(password);
  const meter = [
    ["", ""],
    ["signup.weak", "bg-plate-red"],
    ["signup.fair", "bg-plate-yellow"],
    ["signup.strong", "bg-plate-green"],
  ] as const;

  const submitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errs = {};
    if (!name.trim()) errs.name = a("err.name");
    if (!isEmail(email)) errs.email = a("err.email");
    else if (isEmailTaken(email)) errs.email = authError("email-taken");
    if (!isValidNational(phone)) errs.phone = a("err.phone");
    else if (findUserByPhone(fullPhone(phone))) errs.phone = authError("phone-taken");
    if (password.length < 8) errs.password = a("err.passwordShort");
    if (confirm !== password || !confirm) errs.confirm = a("err.confirm");
    if (!terms) errs.terms = a("err.terms");
    setErrors(errs);
    const first = (["name", "email", "phone", "password", "confirm", "terms"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`su-${first}`)?.focus();
      return;
    }
    setFormError("");
    setStep({ kind: "verify", start: startVerification(fullPhone(phone), "signup") });
  };

  const onVerified = async (ticket: string) => {
    setStep({ kind: "creating" });
    const r = await signUp({ name, email, phone: fullPhone(phone), password, phoneTicket: ticket });
    if (r.ok) {
      setStep({ kind: "address" });
      return;
    }
    setFormError(authError(r.code));
    setStep({ kind: "details" });
  };

  const saveAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const errs = validateAddress(addr, a, { contact: false });
    setAddrErrors(errs);
    const first = (["area", "street", "building"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`su-a-${first}`)?.focus();
      return;
    }
    saveAddress(user.id, toSaved({ ...addr, name: user.name, phone: normalizeNational(user.phone), isDefault: true }));
    router.replace(next);
  };

  const bind = (k: keyof Errs) => ({
    id: `su-${k}`,
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `su-${k}-err` : undefined,
  });
  const signInHref = `/account/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`;

  if (step.kind === "verify" || step.kind === "creating") {
    return (
      <AuthFrame title={a("signup.title")} sub={a("signup.sub")}>
        <Steps current={1} />
        <h2 className="mb-2 text-lg font-bold">{o("su.verifyTitle")}</h2>
        {step.kind === "verify" ? (
          <PhoneVerify
            phone={fullPhone(phone)}
            purpose="signup"
            start={step.start}
            onVerified={(ticket) => void onVerified(ticket)}
            onChangeNumber={() => {
              setStep({ kind: "details" });
              requestAnimationFrame(() => document.getElementById("su-phone")?.focus());
            }}
            idPrefix="su-otp"
          />
        ) : (
          <p role="status" className="text-sm text-steel">
            {o("su.creating")}
          </p>
        )}
      </AuthFrame>
    );
  }

  if (step.kind === "address") {
    return (
      <AuthFrame title={a("signup.title")} sub={a("signup.sub")}>
        <Steps current={2} />
        {user && (
          <p role="status" className="mb-4 inline-flex items-center gap-2 rounded-md bg-[#e8f6ee] px-3 py-2 text-sm font-semibold text-plate-green">
            <CheckIcon className="size-4" />
            {o("su.welcome", { name: user.name.split(" ")[0] })}
          </p>
        )}
        <form onSubmit={saveAddr} noValidate>
          <h2 className="text-lg font-bold">{o("su.addressTitle")}</h2>
          <p className="mb-4 mt-1 text-sm text-steel">{o("su.addressBody")}</p>
          <AddressForm
            value={addr}
            onChange={(v) => {
              setAddr(v);
              setAddrErrors({});
            }}
            errors={addrErrors}
            idPrefix="su-a-"
            showContact={false}
            showDefault={false}
          />
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="submit" className={`${btnPrimary} min-h-12 sm:flex-1`}>
              {o("su.saveAddress")}
            </button>
            <button type="button" onClick={() => router.replace(next)} className={`${btnSecondary} min-h-12 sm:flex-1`}>
              {o("su.skip")}
            </button>
          </div>
        </form>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title={a("signup.title")} sub={a("signup.sub")}>
      <Steps current={0} />
      <form onSubmit={submitDetails} noValidate className="space-y-4">
        {formError && (
          <FormAlert>
            {formError}{" "}
            <Link href={signInHref} className="underline">
              {a("signup.signIn")}
            </Link>
          </FormAlert>
        )}
        <Field id="su-name" label={a("f.name")} error={errors.name}>
          <input {...bind("name")} className={fieldInput} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field id="su-email" label={a("f.email")} error={errors.email}>
          <input
            {...bind("email")}
            className={`${fieldInput} text-start`}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field id="su-phone" label={a("f.phone")} error={errors.phone} hint={o("otp.phoneHint")}>
          <UaeMobileInput
            id="su-phone"
            value={phone}
            onChange={(raw) => setPhone(normalizeNational(raw))}
            invalid={!!errors.phone}
            describedBy={errors.phone ? "su-phone-err" : "su-phone-hint"}
          />
        </Field>
        <div>
          <Field id="su-password" label={a("f.password")} error={errors.password}>
            <PasswordField
              id="su-password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              invalid={!!errors.password}
              describedBy={errors.password ? "su-password-err su-pw-hint" : "su-pw-hint"}
            />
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
          <PasswordField
            id="su-confirm"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            invalid={!!errors.confirm}
            describedBy={errors.confirm ? "su-confirm-err" : undefined}
          />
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
        <button type="submit" className={`${btnPrimary} min-h-12 w-full`}>
          {o("su.continue")}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-steel">
        {a("signup.have")}{" "}
        <Link href={signInHref} className="inline-flex min-h-11 items-center font-semibold text-plate-red underline-offset-2 hover:underline">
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
