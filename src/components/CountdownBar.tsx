import { useState } from "react";
import { useCountdowns, formatMs } from "@/lib/countdown";
import { GlassCard } from "./GlassCard";
import { Play, Pause, RotateCcw, X, Plus, Timer } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function CountdownBar() {
  const { timers, add, start, pause, reset, remove } = useCountdowns();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [mins, setMins] = useState(5);

  return (
    <div className="fixed bottom-4 left-4 z-30 max-w-[min(360px,calc(100vw-32px))] space-y-2">
      {timers.filter(t => t.running || t.remainingMs < t.durationMs).slice(0, 3).map(tm => (
        <GlassCard key={tm.id} className="p-2 pr-3 flex items-center gap-2 text-sm">
          <Timer className="size-4 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="truncate text-xs text-muted-foreground">{tm.label}</div>
            <div className="font-mono font-semibold">{formatMs(tm.remainingMs)}</div>
          </div>
          {tm.running
            ? <button onClick={()=>pause(tm.id)} className="p-1.5 rounded-lg hover:bg-white/10"><Pause className="size-4"/></button>
            : <button onClick={()=>start(tm.id)} className="p-1.5 rounded-lg hover:bg-white/10"><Play className="size-4"/></button>}
          <button onClick={()=>reset(tm.id)} className="p-1.5 rounded-lg hover:bg-white/10"><RotateCcw className="size-3.5"/></button>
          <button onClick={()=>remove(tm.id)} className="p-1.5 rounded-lg hover:bg-white/10"><X className="size-3.5"/></button>
        </GlassCard>
      ))}
      {open ? (
        <GlassCard className="p-3 space-y-2">
          <input value={label} onChange={e=>setLabel(e.target.value)} placeholder="Label (e.g. tea, study)" className="w-full rounded-lg bg-white/5 px-2 py-1.5 text-sm ring-1 ring-white/10"/>
          <div className="flex gap-2 items-center">
            <input type="number" min={1} value={mins} onChange={e=>setMins(+e.target.value||1)} className="w-20 rounded-lg bg-white/5 px-2 py-1.5 text-sm ring-1 ring-white/10"/>
            <span className="text-xs text-muted-foreground">{t("minutes")}</span>
            <button onClick={()=>{ if(label.trim()){ add(label.trim(), mins); setLabel(""); setOpen(false);} }} className="ml-auto gradient-bg text-black px-3 py-1.5 rounded-lg text-xs font-semibold">{t("start")}</button>
            <button onClick={()=>setOpen(false)} className="text-xs text-muted-foreground">✕</button>
          </div>
        </GlassCard>
      ) : (
        <button onClick={()=>setOpen(true)} className="glass rounded-full px-3 py-2 text-xs flex items-center gap-1 hover:bg-white/10">
          <Plus className="size-3.5"/> {t("newTimer")}
        </button>
      )}
    </div>
  );
}