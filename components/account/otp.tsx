"use client";

// Mobile-number verification UI: the code entry panel, a modal wrapper for checkout, the
// simulated phone notification that "delivers" the demo code, and small shared bits.
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CheckIcon, CloseIcon, WhatsAppIcon } from "@/components/shop/icons";
import {
  CODE_LENGTH,
  hideMessage,
  requestCode,
  showMessage,
  toAsciiDigits,
  useDemoInbox,
  verifyCode,
  type DemoMessage,
  type OtpChannel,
  type OtpPurpose,
  type RequestResult,
} from "@/lib/otp";
import { fieldInput } from "./address-form";
import { useOtpText, type OtpText } from "./otp-strings";

// ---------------- clock (one tick per second, null during server render) ----------------
const subscribeSecond = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
const nowSecond = () => Math.floor(Date.now() / 1000);
const useNowSecond = () => useSyncExternalStore(subscribeSecond, nowSecond, () => null);

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function sendErrorText(o: OtpText, r: Extract<RequestResult, { ok: false }>, nowMs: number) {
  const secs = Math.max(1, Math.ceil((r.retryAt - nowMs) / 1000));
  return r.reason === "cooldown" ? o("otp.cooldown", { s: secs }) : o("otp.tooMany", { m: Math.max(1, Math.ceil(secs / 60)) });
}

// ---------------- small shared bits ----------------

export function VerifiedBadge({ className = "" }: { className?: string }) {
  const { o } = useOtpText();
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#e8f6ee] px-2 py-0.5 text-xs font-semibold text-plate-green ${className}`}>
      <CheckIcon className="size-3.5" />
      {o("otp.badge")}
    </span>
  );
}

export function NotVerifiedBadge({ className = "" }: { className?: string }) {
  const { o } = useOtpText();
  return <span className={`inline-flex items-center rounded-full bg-[#fff4e0] px-2 py-0.5 text-xs font-semibold text-[#8a5200] ${className}`}>{o("otp.notVerified")}</span>;
}

/** UAE mobile input with a fixed +971 prefix. `value` is the national part, e.g. "50 123 4567". */
export function UaeMobileInput({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (raw: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <div className="flex" dir="ltr">
      <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-medium text-steel">+971</span>
      <input
        id={id}
        className={`${fieldInput} !rounded-s-none`}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="50 123 4567"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
    </div>
  );
}

const textBtn =
  "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-plate-red underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:text-steel disabled:no-underline";

// ---------------- simulated phone notification ----------------

function ChatBubbleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 3C6.48 3 2 6.94 2 11.8c0 2.6 1.3 4.94 3.36 6.55-.13 1.2-.6 2.43-1.5 3.4a.5.5 0 0 0 .4.84c2.1-.12 3.84-.92 5.05-1.82.86.2 1.76.3 2.69.3 5.52 0 10-3.94 10-8.8S17.52 3 12 3Z" />
    </svg>
  );
}

/** Looks like an iOS/Android notification at the top of the screen. "Fill code" acts like one-time-code autofill. */
function DemoMessageBanner({ message, onFill, onDismiss }: { message: DemoMessage; onFill: () => void; onDismiss: () => void }) {
  const { o } = useOtpText();
  const ref = useRef<HTMLDivElement>(null);
  const wa = message.channel === "whatsapp";

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { transform: "translateY(-24px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }, [message.id]);

  const [before, after] = o("otp.body").split("{code}");
  return (
    <div
      ref={ref}
      role="status"
      aria-label={o("otp.banner")}
      className="fixed inset-x-3 top-3 z-[70] mx-auto max-w-sm rounded-2xl border border-black/5 bg-white/95 p-3 text-start shadow-[0_12px_32px_rgba(16,24,40,0.2)] backdrop-blur sm:top-4"
    >
      <div className="flex items-start gap-3">
        <span className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-white ${wa ? "bg-[#25d366]" : "bg-[#34c759]"}`}>
          {wa ? <WhatsAppIcon className="size-5" /> : <ChatBubbleIcon className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center justify-between gap-2 text-xs text-steel">
            <span>{o(wa ? "otp.app.wa" : "otp.app.sms")}</span>
            <span>{o("otp.now")}</span>
          </p>
          <p className="text-sm font-semibold text-iron">{o("otp.sender")}</p>
          <p className="text-sm leading-snug text-iron">
            {before}
            <bdi dir="ltr" className="tabular font-bold tracking-wider">
              {message.code}
            </bdi>
            {after}
          </p>
        </div>
        <button type="button" onClick={onDismiss} aria-label={o("otp.dismiss")} className="-m-1.5 grid size-11 shrink-0 place-items-center rounded-full text-steel hover:bg-band hover:text-iron">
          <CloseIcon className="size-4" />
        </button>
      </div>
      <div className="mt-1 flex items-center justify-between gap-3 ps-12">
        <p className="text-[11px] leading-tight text-steel">{o(wa ? "otp.demoWa" : "otp.demoSms")}</p>
        <button type="button" onClick={onFill} className="min-h-11 shrink-0 rounded-full bg-iron px-4 text-sm font-semibold text-white hover:bg-black">
          {o("otp.fill")}
        </button>
      </div>
    </div>
  );
}

// ---------------- code entry ----------------

type Pending = { id: string; channel: OtpChannel; expiresAt: number };

/**
 * Six-digit code entry for `phone` ("+971 5X XXX XXXX"). The caller sends the first code with
 * startVerification() in the event handler that opens this panel and passes the result as `start`.
 * Calls onVerified with a single-use ticket once the right code is entered.
 */
export function PhoneVerify({
  phone,
  purpose,
  start,
  onVerified,
  onChangeNumber,
  idPrefix = "otp",
}: {
  phone: string;
  purpose: OtpPurpose;
  start: RequestResult;
  onVerified: (ticket: string) => void;
  onChangeNumber?: () => void;
  idPrefix?: string;
}) {
  const { o } = useOtpText();
  const inbox = useDemoInbox();
  const nowSec = useNowSecond();
  const inputRef = useRef<HTMLInputElement>(null);
  const alive = useRef(true);
  const [pending, setPending] = useState<Pending | null>(start.ok ? { id: start.challengeId, channel: start.channel, expiresAt: start.expiresAt } : null);
  const [channel, setChannel] = useState<OtpChannel>(start.ok ? start.channel : "sms");
  const [retryAt, setRetryAt] = useState(start.ok ? start.resendAt : start.retryAt);
  const [sendFail, setSendFail] = useState<Extract<RequestResult, { ok: false }> | null>(start.ok ? null : start);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    alive.current = true;
    inputRef.current?.focus();
    return () => {
      alive.current = false;
    };
  }, []);

  const message = pending ? inbox.find((m) => m.id === pending.id) : undefined;
  const waitLeft = nowSec === null ? 0 : Math.max(0, Math.ceil(retryAt / 1000 - nowSec));
  const expired = !!pending && nowSec !== null && nowSec * 1000 > pending.expiresAt;
  // A refused send ("wait 30 seconds" / "too many codes") counts down live and clears itself.
  const sendError = sendFail && nowSec !== null && nowSec * 1000 < sendFail.retryAt ? sendErrorText(o, sendFail, nowSec * 1000) : "";
  const shownError = error || sendError;

  const check = (value: string) => {
    if (!pending || done) return;
    const r = verifyCode(pending.id, value);
    if (r.ok) {
      setDone(true);
      setError("");
      setNote(o("otp.verified"));
      // A short pause so the customer sees the green confirmation before the next step.
      window.setTimeout(() => {
        if (alive.current) onVerified(r.ticket);
      }, 600);
      return;
    }
    setCode("");
    setNote("");
    if (r.reason === "wrong") {
      const n = r.attemptsLeft ?? 0;
      setError(n === 1 ? o("otp.wrongOne") : n === 2 ? o("otp.wrongTwo") : o("otp.wrong", { n }));
    } else {
      setError(r.reason === "expired" ? o("otp.expired") : o("otp.locked"));
      if (r.reason === "locked") setPending(null);
    }
    inputRef.current?.focus();
  };

  const onInput = (raw: string) => {
    if (done) return;
    const digits = toAsciiDigits(raw).replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    if (error && digits) setError("");
    if (digits.length === CODE_LENGTH) check(digits);
  };

  const send = (via: OtpChannel, switchChannel: boolean) => {
    const r = requestCode(phone, purpose, via, { switchChannel });
    if (!r.ok) {
      setError("");
      setSendFail(r);
      setRetryAt(r.retryAt);
      return;
    }
    setSendFail(null);
    setPending({ id: r.challengeId, channel: r.channel, expiresAt: r.expiresAt });
    setChannel(r.channel);
    setRetryAt(r.resendAt);
    setCode("");
    setError("");
    setNote(o("otp.resent"));
    inputRef.current?.focus();
  };

  const sentKey = channel === "whatsapp" ? "otp.sentWa" : "otp.sentSms";
  const errId = `${idPrefix}-err`;
  const boxTone = (i: number) => {
    if (done) return "border-plate-green bg-[#e8f6ee] text-plate-green";
    if (shownError) return "border-plate-red";
    if (focused && i === Math.min(code.length, CODE_LENGTH - 1)) return "border-iron ring-2 ring-plate-blue/40";
    return "border-[#cfd3d8]";
  };

  return (
    <div>
      <p className="text-sm text-steel">
        {o(sentKey)}{" "}
        <bdi dir="ltr" className="whitespace-nowrap font-semibold text-iron">
          {phone}
        </bdi>
      </p>

      <label htmlFor={`${idPrefix}-code`} className="mb-1.5 mt-4 block text-sm font-medium">
        {o("otp.codeLabel")}
      </label>
      <div className="relative max-w-xs" dir="ltr">
        <input
          ref={inputRef}
          id={`${idPrefix}-code`}
          value={code}
          onChange={(e) => onInput(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          readOnly={done}
          aria-invalid={!!shownError}
          aria-describedby={shownError ? errId : `${idPrefix}-note`}
          className="absolute inset-0 z-10 size-full cursor-text text-base opacity-0"
        />
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: CODE_LENGTH }, (_, i) => (
            <span key={i} className={`tabular grid h-12 place-items-center rounded-md border bg-white text-xl font-bold transition-colors sm:h-14 sm:text-2xl ${boxTone(i)}`}>
              {code[i] ?? ""}
            </span>
          ))}
        </div>
      </div>

      {shownError ? (
        <p id={errId} role="alert" className="mt-2 text-sm font-medium text-plate-red-dark">
          {shownError}
        </p>
      ) : null}
      <p id={`${idPrefix}-note`} role="status" className={`mt-2 text-sm ${done ? "inline-flex items-center gap-1.5 font-semibold text-plate-green" : "text-steel"}`}>
        {done && <CheckIcon className="size-4" />}
        {done ? note : expired ? o("otp.expired") : note || o("otp.expiresNote")}
      </p>

      {!done && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5">
          <button type="button" className={textBtn} disabled={waitLeft > 0} onClick={() => send(channel, false)}>
            {waitLeft > 0 ? (
              <>
                {o("otp.resendIn", { t: "" }).trim()}{" "}
                <bdi dir="ltr" className="tabular">
                  {mmss(waitLeft)}
                </bdi>
              </>
            ) : (
              o("otp.resend")
            )}
          </button>
          <button type="button" className={textBtn} onClick={() => send(channel === "sms" ? "whatsapp" : "sms", true)}>
            {channel === "sms" && <WhatsAppIcon className="size-4" />}
            {o(channel === "sms" ? "otp.viaWa" : "otp.viaSms")}
          </button>
          {onChangeNumber && (
            <button type="button" className={textBtn} onClick={onChangeNumber}>
              {o("otp.change")}
            </button>
          )}
          {message?.hidden && (
            <button type="button" className={textBtn} onClick={() => showMessage(message.id)}>
              {o("otp.showAgain")}
            </button>
          )}
        </div>
      )}

      {message && !message.hidden && !done && (
        <DemoMessageBanner message={message} onFill={() => onInput(message.code)} onDismiss={() => hideMessage(message.id)} />
      )}
    </div>
  );
}

// ---------------- modal wrapper (checkout) ----------------

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Modal around PhoneVerify. Escape and the close button call onClose; focus stays inside and
 * returns to where it was. The demo notification renders inside the dialog so it stays reachable.
 */
export function OtpDialog({
  open,
  phone,
  purpose,
  start,
  onVerified,
  onClose,
  children,
}: {
  open: boolean;
  phone: string;
  purpose: OtpPurpose;
  start: RequestResult | null;
  onVerified: (ticket: string) => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { o } = useOtpText();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      const panel = ref.current;
      if (e.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open || !start) return null;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-iron/55 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-bold">
            {o("otp.dialogTitle")}
          </h2>
          <button type="button" onClick={onClose} aria-label={o("otp.close")} className="-m-2 grid size-11 shrink-0 place-items-center rounded-full text-steel hover:bg-band hover:text-iron">
            <CloseIcon className="size-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-steel">{children ?? o("otp.dialogBody")}</p>
        <div className="mt-4">
          <PhoneVerify phone={phone} purpose={purpose} start={start} onVerified={onVerified} idPrefix="otp-dlg" />
        </div>
      </div>
    </div>
  );
}
