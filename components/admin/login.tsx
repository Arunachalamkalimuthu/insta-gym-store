"use client";

import { Logo } from "@/components/brand/logo";
import { useState } from "react";
import { signIn } from "./auth";
import { btnPrimary, Field, inputCls } from "./ui";

export function Login() {
  const [email, setEmail] = useState("owner@instagym.ae");
  const [password, setPassword] = useState("demo1234");
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f9] px-4 py-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          signIn();
        }}
        className="w-full max-w-sm rounded-2xl border border-line bg-white p-7 shadow-[0_8px_30px_rgba(16,24,40,0.06)]"
      >
        <div className="mb-6 flex items-center gap-3">
          <Logo className="h-8 w-auto" />
          <span className="rounded-md bg-[#f1f2f4] px-2 py-0.5 text-xs font-semibold text-steel">Admin</span>
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Sign in to your back office</h1>
        <p className="mt-1.5 mb-6 text-sm text-steel">
          This is a demo. The details are filled in and any email and password will work.
        </p>
        <div className="space-y-4">
          <Field label="Email">
            <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </Field>
          <Field label="Password">
            <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          <button type="submit" className={`${btnPrimary} h-10 w-full`}>
            Sign in
          </button>
        </div>
      </form>
    </main>
  );
}
