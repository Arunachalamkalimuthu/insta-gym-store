"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fmtTime, getClass, getCoach, useSessions } from "@/lib/classes";
import { useCurrentUser } from "@/lib/auth";
import { btnPrimary } from "@/components/shop/ui";
import { Avatar, ClassImage, LiveDot, NotFound, SendIcon, UsersIcon, className, useS } from "./common";

interface Msg {
  id: number;
  who: string;
  text: string;
  mine?: boolean;
  coach?: boolean;
}
const SEED: Omit<Msg, "id">[] = [
  { who: "Aisha", text: "Morning everyone, ready to go" },
  { who: "Khalid", text: "Streaming from Abu Dhabi today" },
  { who: "Coach", text: "Welcome in. Grab water and a mat, we start with a gentle warm-up.", coach: true },
  { who: "Priya", text: "Can you see my camera? No? Fine, I am just here for the music" },
];
const LATER: Omit<Msg, "id">[] = [
  { who: "Marco", text: "That last round was tough" },
  { who: "Coach", text: "Keep your shoulders down and breathe out on the effort.", coach: true },
  { who: "Noor", text: "Loving the pace today" },
  { who: "Yusuf", text: "30 seconds to go, you got this" },
];
const REACTIONS = ["👏", "🔥", "💪", "❤️"];

export function LiveRoom() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { s } = useS();
  const session = useSessions().find((x) => x.id === sessionId);
  const c = session && getClass(session.classSlug);
  if (!session || !c) return <NotFound title={s.sessionNotFound} body={s.sessionNotFoundBody} cta={s.seeSchedule} />;
  if (session.format !== "live") return <NotFound title={s.notLiveTitle} body={s.notLiveBody} cta={s.seeSchedule} />;
  return <Room sessionStart={session.startsAt} slug={c.slug} base={session.booked} />;
}

function Room({ sessionStart, slug, base }: { sessionStart: string; slug: string; base: number }) {
  const { s, f, locale } = useS();
  const c = getClass(slug)!;
  const coach = getCoach(c.coachId);
  const user = useCurrentUser();
  const [elapsed, setElapsed] = useState(0);
  const [viewers, setViewers] = useState(base * 3 + 17);
  const [msgs, setMsgs] = useState<Msg[]>(() => SEED.map((m, i) => ({ ...m, id: i })));
  const [draft, setDraft] = useState("");
  const [floaters, setFloaters] = useState<{ id: number; e: string; x: number }[]>([]);
  const idRef = useRef(100);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setElapsed((x) => x + 1), 1000);
    const v = setInterval(() => setViewers((x) => Math.max(20, x + Math.round(Math.random() * 6 - 2.5))), 4000);
    return () => {
      clearInterval(t);
      clearInterval(v);
    };
  }, []);

  useEffect(() => {
    const timers = LATER.map((m, i) =>
      setTimeout(() => setMsgs((l) => [...l, { ...m, id: idRef.current++ }]), 9000 * (i + 1)),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMsgs((l) => [...l, { id: idRef.current++, who: user?.name.split(" ")[0] ?? s.you, text, mine: true }]);
    setDraft("");
  };

  const react = (emoji: string) => {
    const id = idRef.current++;
    setFloaters((l) => [...l.slice(-12), { id, e: emoji, x: 10 + Math.random() * 80 }]);
    setTimeout(() => setFloaters((l) => l.filter((x) => x.id !== id)), 2200);
  };

  return (
    <div className="bg-iron text-white">
      <style>{`@media (prefers-reduced-motion: no-preference){@keyframes ig-float{from{transform:translateY(0);opacity:1}to{transform:translateY(-140px);opacity:0}}.ig-float{animation:ig-float 2s ease-out forwards}}`}</style>
      <div className="mx-auto grid w-full max-w-[1400px] gap-0 lg:grid-cols-[1fr_380px] lg:gap-5 lg:px-8 lg:py-6">
        <div className="min-w-0">
          <div className="relative aspect-video overflow-hidden bg-black lg:rounded-lg">
            <ClassImage src={c.image} alt={className(c, locale)} sizes="(min-width: 1024px) 66vw, 100vw" priority />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />
            <div className="absolute start-3 top-3 flex items-center gap-2 sm:start-4 sm:top-4">
              <span className="inline-flex items-center gap-1.5 rounded bg-plate-red px-2.5 py-1.5 text-xs font-bold leading-none tracking-wide">
                <span className="relative inline-flex size-2" aria-hidden="true">
                  <span className="absolute inline-flex size-full rounded-full bg-white opacity-70 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-white" />
                </span>
                {s.liveCaps}
              </span>
              <span className="tabular inline-flex items-center gap-1.5 rounded bg-black/60 px-2.5 py-1.5 text-xs font-semibold leading-none backdrop-blur">
                <UsersIcon className="size-3.5" />
                {viewers}
                <span className="sr-only">{s.watching}</span>
              </span>
            </div>
            <div className="absolute end-3 top-3 rounded bg-black/60 px-2.5 py-1.5 text-xs font-semibold leading-none backdrop-blur sm:end-4 sm:top-4">
              <span className="tabular" aria-label={f(s.inClass, { t: `${mm}:${ss}` })}>
                {mm}:{ss}
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40" aria-hidden="true">
              {floaters.map((x) => (
                <span key={x.id} className="ig-float absolute bottom-4 text-3xl" style={{ insetInlineStart: `${x.x}%` }}>
                  {x.e}
                </span>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-3 sm:p-4">
              <Avatar coachId={c.coachId} size={40} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold sm:text-base">{className(c, locale)}</p>
                <p className="truncate text-xs text-white/80 sm:text-sm">{f(s.withCoach, { name: coach?.name ?? "" })}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-0">
            <div className="flex items-center gap-1.5" role="group" aria-label={s.reactions}>
              {REACTIONS.map((e) => (
                <button key={e} type="button" onClick={() => react(e)} aria-label={`${s.react} ${e}`} className="grid size-11 place-items-center rounded-full bg-white/10 text-xl transition-colors hover:bg-white/20">
                  {e}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <p className="hidden text-sm text-white/70 sm:block">
                {f(s.scheduledFor, { time: fmtTime(sessionStart, locale) })}
              </p>
              <Link href="/classes/bookings" className={`${btnPrimary} min-h-11`}>
                {s.leaveClass}
              </Link>
            </div>
          </div>
          <p className="px-4 pb-4 text-xs text-white/60 lg:px-0">{s.mockRoom}</p>
        </div>

        <section aria-label={s.chat} className="flex h-[26rem] flex-col border-t border-white/10 bg-[#1d2125] lg:h-[calc(100dvh-9rem)] lg:min-h-[28rem] lg:rounded-lg lg:border">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <h2 className="text-sm font-bold">{s.chat}</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
              <LiveDot />
              {s.liveCaps}
            </span>
          </div>
          <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {msgs.map((m) => (
              <p key={m.id} className="text-sm leading-snug">
                <span className={`font-bold ${m.coach ? "text-[#ff8a90]" : m.mine ? "text-[#8fd3a8]" : "text-white/70"}`}>
                  {m.coach ? coach?.name.split(" ")[0] : m.who}
                  {m.coach && <span className="ms-1.5 rounded bg-plate-red px-1.5 py-0.5 align-middle text-[10px] font-bold text-white">{s.coachTag}</span>}
                </span>
                <span className="mx-1.5 text-white/40">·</span>
                <span className="text-white/95">{m.text}</span>
              </p>
            ))}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3">
            <label className="sr-only" htmlFor="chat-input">
              {s.chatPlaceholder}
            </label>
            <input
              id="chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={200}
              placeholder={s.chatPlaceholder}
              className="min-h-11 min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-white/50"
            />
            <button type="submit" disabled={!draft.trim()} aria-label={s.send} className="grid size-11 shrink-0 place-items-center rounded-md bg-plate-red text-white hover:bg-plate-red-dark disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/50">
              <SendIcon className="size-5 rtl:-scale-x-100" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
