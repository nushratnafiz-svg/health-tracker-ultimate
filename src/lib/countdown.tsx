import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

export type Timer = {
  id: string;
  label: string;
  durationMs: number;
  remainingMs: number;
  running: boolean;
  startedAt?: number; // epoch ms when running
};

type Ctx = {
  timers: Timer[];
  add: (label: string, minutes: number) => void;
  start: (id: string) => void;
  pause: (id: string) => void;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

const C = createContext<Ctx>({} as Ctx);
const KEY = "ht-timers-v1";

export function CountdownProvider({ children }: { children: ReactNode }) {
  const [timers, setTimers] = useState<Timer[]>([]);
  const tick = useRef<number | null>(null);

  // Hydrate from storage; rebase remaining for any running timer.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved: Timer[] = JSON.parse(raw);
        const now = Date.now();
        setTimers(saved.map(t => {
          if (t.running && t.startedAt) {
            const elapsed = now - t.startedAt;
            const rem = Math.max(0, t.remainingMs - elapsed);
            return { ...t, remainingMs: rem, startedAt: rem > 0 ? now : undefined, running: rem > 0 };
          }
          return t;
        }));
      }
    } catch {}
  }, []);

  // Persist
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(timers)); } catch {}
  }, [timers]);

  // Global tick
  useEffect(() => {
    if (tick.current) window.clearInterval(tick.current);
    tick.current = window.setInterval(() => {
      setTimers(prev => prev.map(t => {
        if (!t.running || !t.startedAt) return t;
        const elapsed = Date.now() - t.startedAt;
        const rem = Math.max(0, t.remainingMs - elapsed);
        if (rem === 0) {
          toast.success(`⏰ ${t.label} finished`);
          try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=").play().catch(()=>{}); } catch {}
          return { ...t, running: false, remainingMs: 0, startedAt: undefined };
        }
        return { ...t, remainingMs: rem, startedAt: Date.now() };
      }));
    }, 500);
    return () => { if (tick.current) window.clearInterval(tick.current); };
  }, []);

  const add: Ctx["add"] = (label, minutes) => {
    const ms = Math.max(1, Math.round(minutes * 60_000));
    setTimers(t => [...t, { id: crypto.randomUUID(), label, durationMs: ms, remainingMs: ms, running: false }]);
  };
  const start: Ctx["start"] = (id) => setTimers(ts => ts.map(t => t.id===id ? { ...t, running: true, startedAt: Date.now() } : t));
  const pause: Ctx["pause"] = (id) => setTimers(ts => ts.map(t => t.id===id ? { ...t, running: false, startedAt: undefined } : t));
  const reset: Ctx["reset"] = (id) => setTimers(ts => ts.map(t => t.id===id ? { ...t, running: false, startedAt: undefined, remainingMs: t.durationMs } : t));
  const remove: Ctx["remove"] = (id) => setTimers(ts => ts.filter(t => t.id!==id));

  return <C.Provider value={{ timers, add, start, pause, reset, remove }}>{children}</C.Provider>;
}

export const useCountdowns = () => useContext(C);

export function formatMs(ms: number) {
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}