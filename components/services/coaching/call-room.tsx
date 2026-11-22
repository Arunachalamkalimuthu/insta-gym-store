"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/shop/sheet";
import { btnPrimary, btnSecondary, inputCls } from "@/components/shop/ui";
import { fmtDateTime, trainerById, useCoaching, type Booking, type Trainer } from "@/lib/coaching";
import { useCurrentUser } from "@/lib/auth";
import {
  CheckCircleIcon,
  ChatIcon,
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  ScreenIcon,
  SendIcon,
  TrainerPhoto,
  VideoIcon,
  VideoOffIcon,
  XIcon,
  firstName,
  initials,
  trainerTitle,
  useC,
} from "./shared";

type Cam = "off" | "starting" | "on" | "denied" | "unavailable";
type Phase = "connecting" | "live" | "ended";
interface Msg {
  id: number;
  from: "trainer" | "me";
  text: string;
  at: string;
}

export function CallRoom() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { ready, bookings, trainers } = useCoaching();
  const { t } = useC();

  if (!ready) return <div className="grid min-h-[70vh] place-items-center text-steel">{t("call.loading")}</div>;
  const booking = bookings.find((b) => b.id === bookingId);
  const trainer = booking ? trainerById(trainers, booking.trainerId) : undefined;
  if (!booking || !trainer || booking.status === "cancelled") {
    const cancelled = booking?.status === "cancelled";
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="display text-4xl">{cancelled ? t("call.cancelled.title") : t("call.missing.title")}</h1>
        <p className="mt-3 text-steel">{cancelled ? t("call.cancelled.body") : t("call.missing.body")}</p>
        <Link href="/coaching/sessions" className={`${btnPrimary} mt-6 h-12`}>
          {t("common.mySessions")}
        </Link>
      </div>
    );
  }
  return <Room booking={booking} trainer={trainer} />;
}

const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Room({ booking, trainer }: { booking: Booking; trainer: Trainer }) {
  const { t, locale } = useC();
  const user = useCurrentUser();
  const myName = user?.name ?? booking.name;

  const [phase, setPhase] = useState<Phase>("connecting");
  const [seconds, setSeconds] = useState(0);
  const [final, setFinal] = useState(0);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState<Cam>("off");
  const [speaking, setSpeaking] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 1, from: "trainer", text: "", at: "" }]);
  const [tip, setTip] = useState(false);

  const stream = useRef<MediaStream | null>(null);
  const videoEl = useRef<HTMLVideoElement>(null);
  const alive = useRef(true);
  const chatEnd = useRef<HTMLDivElement>(null);

  const stopCamera = useCallback(() => {
    stream.current?.getTracks().forEach((tr) => tr.stop());
    stream.current = null;
    if (videoEl.current) videoEl.current.srcObject = null;
  }, []);

  // keep the page behind the room from scrolling; always release the camera when leaving
  useEffect(() => {
    alive.current = true;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      alive.current = false;
      html.style.overflow = prev;
      stopCamera();
    };
  }, [stopCamera]);

  // "connecting" lasts a moment, then the timer runs
  useEffect(() => {
    if (phase !== "connecting") return;
    const id = setTimeout(() => setPhase("live"), 1600);
    return () => clearTimeout(id);
  }, [phase]);
  useEffect(() => {
    if (phase !== "live") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // the trainer "speaks" on and off
  useEffect(() => {
    if (phase !== "live") return;
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      setSpeaking((s) => !s);
      id = setTimeout(tick, 1800 + Math.random() * 2600);
    };
    id = setTimeout(tick, 2400);
    return () => clearTimeout(id);
  }, [phase]);

  // show the live preview once the <video> exists
  useEffect(() => {
    if (cam === "on" && videoEl.current && stream.current) videoEl.current.srcObject = stream.current;
  }, [cam]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: "end" });
  }, [msgs, chatOpen]);

  const turnCameraOn = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCam("unavailable");
      return;
    }
    setCam("starting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (!alive.current) {
        s.getTracks().forEach((tr) => tr.stop());
        return;
      }
      stream.current = s;
      setCam("on");
    } catch (e) {
      if (!alive.current) return;
      const name = (e as DOMException)?.name;
      setCam(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unavailable");
    }
  };
  const turnCameraOff = () => {
    stopCamera();
    setCam("off");
  };
  const toggleCam = () => (cam === "on" ? turnCameraOff() : cam === "starting" ? undefined : void turnCameraOn());

  const endCall = () => {
    stopCamera();
    setCam("off");
    setFinal(seconds);
    setChatOpen(false);
    setPhase("ended");
  };
  const rejoin = () => {
    setSeconds(0);
    setPhase("connecting");
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const at = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dubai" }).format(new Date());
    setMsgs((m) => [...m, { id: m.length + 1, from: "me", text, at }]);
    setDraft("");
  };

  if (phase === "ended") return <Summary booking={booking} trainer={trainer} seconds={final} onRejoin={rejoin} />;

  const connecting = phase === "connecting";
  const camMessage = cam === "denied" ? t("call.cam.denied") : cam === "unavailable" ? t("call.cam.unavailable") : null;

  const ctl = "grid size-12 place-items-center rounded-full text-white transition-colors sm:size-14";
  return (
    <div className="fixed inset-0 z-[45] flex flex-col bg-[#0e1013] text-white" style={{ height: "100dvh" }} role="region" aria-label={t("call.region", { name: trainer.name })}>
      {/* top bar */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/coaching/sessions" onClick={() => stopCamera()} className="rounded-md px-1 py-2 text-[13px] font-semibold text-white/70 hover:text-white">
            <span aria-hidden="true" className="ltr:mr-1 rtl:ml-1">
              ‹
            </span>
            {t("call.back")}
          </Link>
          <p className="hidden min-w-0 truncate text-sm font-semibold sm:block">
            {t("call.with", { name: trainer.name })}
            <span className="ms-2 font-normal text-white/60">{fmtDateTime(booking.startsAt, locale)}</span>
          </p>
        </div>
        <p className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold" role="timer" aria-label={t("call.timer")}>
          <span className={`size-2 rounded-full ${connecting ? "bg-amber" : "bg-plate-red motion-safe:animate-pulse"}`} />
          <span className="tabular" dir="ltr">
            {connecting ? t("call.connecting") : fmtClock(seconds)}
          </span>
        </p>
      </div>

      {/* stage */}
      <div className="relative min-h-0 flex-1 px-0 pb-0 sm:px-5">
        <div
          className={`relative h-full overflow-hidden bg-[#1b1f24] sm:rounded-xl ${speaking && !connecting ? "ring-[3px] ring-inset ring-[#34d399]/80" : "ring-[3px] ring-inset ring-transparent"} transition-shadow duration-500`}
        >
          <TrainerPhoto trainer={trainer} sizes="100vw" priority className="absolute inset-0" position="object-[50%_18%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/25" />
          {connecting && (
            <div className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-sm" role="status">
              <div className="text-center">
                <span className="mx-auto block size-10 rounded-full border-2 border-white/30 border-t-white motion-safe:animate-spin" />
                <p className="mt-4 text-base font-semibold">{t("call.joining", { name: firstName(trainer.name) })}</p>
                <p className="mt-1 text-sm text-white/65">{t("call.joining.sub")}</p>
              </div>
            </div>
          )}
          <div className="absolute bottom-24 start-3 flex items-center gap-2 rounded-md bg-black/55 px-3 py-1.5 backdrop-blur sm:bottom-28 sm:start-5">
            <span className="text-sm font-bold">{trainer.name}</span>
            {speaking && !connecting && (
              <span className="flex h-3.5 items-end gap-0.5" aria-label={t("call.speaking")} role="img">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="w-0.5 rounded-full bg-[#34d399] motion-safe:animate-pulse" style={{ height: `${6 + ((i * 5) % 8)}px`, animationDelay: `${i * 150}ms` }} />
                ))}
              </span>
            )}
          </div>

          {/* self view */}
          <div className="absolute end-3 top-3 w-[7.2rem] overflow-hidden rounded-lg border border-white/30 bg-[#2a2f36] shadow-xl sm:end-5 sm:top-5 sm:w-56 lg:w-64">
            <div className="relative aspect-[3/4] sm:aspect-video">
              {cam === "on" ? (
                <video ref={videoEl} autoPlay playsInline muted className="size-full -scale-x-100 object-cover" aria-label={t("call.selfview")} />
              ) : (
                <div className="grid size-full place-items-center">
                  <span className="grid size-14 place-items-center rounded-full bg-white/15 text-xl font-bold sm:size-16 sm:text-2xl" aria-hidden="true">
                    {initials(myName)}
                  </span>
                  <span className="absolute inset-x-0 bottom-1.5 text-center text-[10px] font-medium text-white/60 sm:text-xs">
                    {cam === "starting" ? t("call.cam.starting") : t("call.cam.off")}
                  </span>
                </div>
              )}
              <div className="absolute bottom-1.5 start-1.5 flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold sm:text-xs">
                {!mic && <MicOffIcon className="size-3 text-[#ff8a8f]" />}
                {t("call.you")}
              </div>
            </div>
          </div>

          {camMessage && (
            <div role="alert" className="absolute inset-x-3 top-[10.5rem] mx-auto flex max-w-sm items-start gap-2.5 rounded-lg bg-white p-3.5 text-sm text-iron shadow-xl sm:inset-x-auto sm:end-5 sm:top-[11.5rem] sm:mx-0 sm:w-64 lg:top-[13rem] lg:w-64">
              <VideoOffIcon className="mt-0.5 size-5 shrink-0 text-plate-red" />
              <p className="leading-snug">{camMessage}</p>
              <button type="button" onClick={() => setCam("off")} aria-label={t("common.dismiss")} className="-m-2 grid size-11 shrink-0 place-items-center text-steel hover:text-iron">
                <XIcon className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* controls */}
      <div className="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto flex max-w-xl items-start justify-center gap-3 px-3 sm:gap-5">
          <Control label={mic ? t("call.mic.mute") : t("call.mic.unmute")} short={t("call.mic")}>
            <button type="button" onClick={() => setMic((m) => !m)} aria-pressed={!mic} aria-label={mic ? t("call.mic.mute") : t("call.mic.unmute")} className={`${ctl} ${mic ? "bg-white/15 hover:bg-white/25" : "bg-white text-iron hover:bg-white/90"}`}>
              {mic ? <MicIcon /> : <MicOffIcon />}
            </button>
          </Control>
          <Control label={cam === "on" ? t("call.cam.turnOff") : t("call.cam.turnOn")} short={t("call.cam")}>
            <button type="button" onClick={toggleCam} aria-label={cam === "on" ? t("call.cam.turnOff") : t("call.cam.turnOn")} className={`${ctl} ${cam === "on" ? "bg-white/15 hover:bg-white/25" : "bg-white text-iron hover:bg-white/90"}`}>
              {cam === "on" ? <VideoIcon /> : <VideoOffIcon />}
            </button>
          </Control>
          <Control label={t("call.share.tip")} short={t("call.share")}>
            <div className="relative" onMouseEnter={() => setTip(true)} onMouseLeave={() => setTip(false)}>
              <button
                type="button"
                aria-disabled="true"
                aria-label={`${t("call.share")}. ${t("call.share.tip")}`}
                onFocus={() => setTip(true)}
                onBlur={() => setTip(false)}
                onClick={() => setTip(true)}
                className={`${ctl} cursor-not-allowed bg-white/10 text-white/40`}
              >
                <ScreenIcon />
              </button>
              {tip && (
                <span role="tooltip" className="pointer-events-none absolute bottom-full start-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold text-iron shadow-lg rtl:translate-x-1/2">
                  {t("call.share.tip")}
                </span>
              )}
            </div>
          </Control>
          <Control label={t("call.chat")} short={t("call.chat")}>
            <button type="button" onClick={() => setChatOpen(true)} aria-label={t("call.chat")} className={`${ctl} bg-white/15 hover:bg-white/25`}>
              <ChatIcon />
              {msgs.length > 1 && <span className="sr-only">{msgs.length}</span>}
            </button>
          </Control>
          <Control label={t("call.end")} short={t("call.end")}>
            <button type="button" onClick={endCall} aria-label={t("call.end")} className={`${ctl} bg-plate-red hover:bg-plate-red-dark`}>
              <PhoneOffIcon />
            </button>
          </Control>
        </div>
      </div>

      {/* chat */}
      <Sheet open={chatOpen} onClose={() => setChatOpen(false)} label={t("call.chat")}>
        <div className="flex h-full max-h-dvh flex-col bg-white text-iron">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold">{t("call.chat")}</h2>
              <span className="text-xs text-steel">{t("call.chat.sub")}</span>
            </div>
            <button type="button" onClick={() => setChatOpen(false)} aria-label={t("common.close")} className="grid size-11 place-items-center rounded-full hover:bg-band">
              <XIcon />
            </button>
          </div>
          <ul className="flex-1 space-y-3 overflow-y-auto bg-band px-4 py-4" aria-live="polite">
            {msgs.map((m) => {
              const text = m.from === "trainer" ? t("call.greeting", { name: firstName(myName), trainer: firstName(trainer.name) }) : m.text;
              return (
                <li key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug ${m.from === "me" ? "rounded-ee-sm bg-iron text-white" : "rounded-es-sm bg-white text-iron shadow-sm"}`}>
                    <p className="break-words">{text}</p>
                    {m.at && <p className={`tabular mt-1 text-[10px] ${m.from === "me" ? "text-white/60" : "text-steel"}`}>{m.at}</p>}
                  </div>
                </li>
              );
            })}
            <div ref={chatEnd} />
          </ul>
          <form onSubmit={send} className="flex shrink-0 items-center gap-2 border-t border-line bg-white p-3">
            <input data-autofocus className={`${inputCls} h-12`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("call.chat.placeholder")} aria-label={t("call.chat.placeholder")} maxLength={300} />
            <button type="submit" disabled={!draft.trim()} aria-label={t("call.chat.send")} className="grid size-12 shrink-0 place-items-center rounded-md bg-plate-red text-white transition-colors hover:bg-plate-red-dark disabled:bg-steel/30">
              <SendIcon className="size-5 rtl:-scale-x-100" />
            </button>
          </form>
        </div>
      </Sheet>
    </div>
  );
}

function Control({ children, short }: { children: React.ReactNode; label: string; short: string }) {
  return (
    <div className="flex w-14 flex-col items-center gap-1.5 sm:w-16">
      {children}
      <span className="text-[11px] font-medium text-white/70">{short}</span>
    </div>
  );
}

function Summary({ booking, trainer, seconds, onRejoin }: { booking: Booking; trainer: Trainer; seconds: number; onRejoin: () => void }) {
  const { t } = useC();
  return (
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-band">
      <div className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-4 py-10">
        <div className="rounded-xl border border-line bg-white p-6 text-center shadow-sm sm:p-8">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e5f6ec] text-plate-green">
            <CheckCircleIcon className="size-9" />
          </span>
          <h1 className="display mt-4 text-4xl sm:text-5xl">{t("sum2.title")}</h1>
          <p className="mt-2 text-steel">{t("sum2.body", { name: trainer.name, time: fmtClock(seconds) })}</p>

          <div className="mt-6 flex items-center gap-3 rounded-lg bg-band p-3 text-start">
            <TrainerPhoto trainer={trainer} sizes="56px" className="size-14 shrink-0 rounded-md" />
            <div className="min-w-0">
              <p className="font-bold">{trainer.name}</p>
              <p className="truncate text-sm text-steel">{trainerTitle(t, trainer.id)}</p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-dashed border-[#cfd3d8] p-4 text-start">
            <h2 className="text-sm font-bold">{t("sum2.notes")}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-steel">{t("sum2.notes.body", { name: firstName(trainer.name) })}</p>
          </div>

          <div className="mt-6 grid gap-3">
            <Link href={`/coaching/${trainer.id}`} className={`${btnPrimary} h-12`}>
              {t("sum2.next")}
            </Link>
            <Link href="/coaching/sessions" className={`${btnSecondary} h-12`}>
              {t("common.mySessions")}
            </Link>
            <button type="button" onClick={onRejoin} className="h-11 text-sm font-semibold text-steel hover:text-iron hover:underline">
              {t("sum2.rejoin")}
            </button>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-steel">{t("sum2.ref", { id: booking.id })}</p>
      </div>
    </div>
  );
}
