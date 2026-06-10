import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { MindGames, type GameMode } from "@/components/MindGames";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/mind")({
  head: () => ({ meta: [{ title: "Mind — Health Tracer" }] }),
  component: MindPage,
});

const MOODS = [
  { k: "happy", e: "😄" }, { k: "excited", e: "🤩" }, { k: "relaxed", e: "😌" },
  { k: "sad", e: "😢" }, { k: "stressed", e: "😣" }, { k: "angry", e: "😠" },
];

function MindPage() {
  const { user } = useAuth(); const uid = user!.id; const qc = useQueryClient();
  const { t } = useI18n();
  const [note, setNote] = useState("");
  const [journal, setJournal] = useState("");
  const [calm, setCalm] = useState(false);
  const [phase, setPhase] = useState<"in"|"hold"|"out">("in");
  const [mode, setMode] = useState<GameMode>("default");

  const moods = useQuery({ queryKey:["mood",uid], queryFn: async () => (await supabase.from("mood_logs").select("*").order("logged_at",{ascending:false}).limit(7)).data ?? [] });
  const entries = useQuery({ queryKey:["journal",uid], queryFn: async () => (await supabase.from("journal_entries").select("*").order("logged_at",{ascending:false}).limit(7)).data ?? [] });

  const addMood = useMutation({
    mutationFn: async (mood: string) => { await supabase.from("mood_logs").insert({ user_id: uid, mood, note: note||null }); },
    onSuccess: () => { setNote(""); qc.invalidateQueries({queryKey:["mood"]}); qc.invalidateQueries({queryKey:["today"]}); toast.success("Mood logged"); }
  });
  const addJournal = useMutation({
    mutationFn: async (kind: string) => { await supabase.from("journal_entries").insert({ user_id: uid, kind, content: journal }); },
    onSuccess: () => { setJournal(""); qc.invalidateQueries({queryKey:["journal"]}); toast.success("Saved"); }
  });

  // Box breathing 4-4-4
  useEffect(() => {
    if (!calm) return;
    const id = setInterval(() => setPhase(p => p === "in" ? "hold" : p === "hold" ? "out" : "in"), 4000);
    return () => clearInterval(id);
  }, [calm]);

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Mind & <span className="gradient-text">wellness</span></h1>

      <GlassCard className="p-5">
        <h3 className="font-semibold">How do you feel right now?</h3>
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {MOODS.map(m => <button key={m.k} onClick={()=>addMood.mutate(m.k)} className="glass rounded-xl py-3 text-2xl hover:bg-white/10 transition" title={m.k}>{m.e}</button>)}
        </div>
        <input value={note} onChange={(e)=>setNote(e.target.value)} placeholder="Optional note…" className="mt-3 w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
      </GlassCard>

      <GlassCard className="p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-semibold">{t("games")}</h3>
          <div className="flex gap-1 text-xs">
            {(["default","focus","calm","anger"] as GameMode[]).map(m => (
              <button key={m} onClick={()=>setMode(m)} className={`px-2.5 py-1 rounded-lg ${mode===m?"gradient-bg text-black font-semibold":"glass"}`}>
                {m==="default"?"All":m==="focus"?t("focusMode"):m==="calm"?t("calmMode"):t("angerMode")}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Games adapt to your current mode.</p>
        <div className="mt-3"><MindGames mode={mode}/></div>
      </GlassCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard className="p-5">
          <h3 className="font-semibold">Calm-down mode</h3>
          <p className="text-sm text-muted-foreground">Anger or stress? Take a minute. Box breathing 4-4-4.</p>
          {!calm ? <button onClick={()=>setCalm(true)} className="mt-3 gradient-bg text-black px-4 py-2 rounded-xl ring-glow">Begin</button> : (
            <div className="mt-5 text-center">
              <motion.div animate={{ scale: phase==="in"?1.3 : phase==="hold"?1.3 : 0.9 }} transition={{ duration: 4, ease:"easeInOut" }} className="mx-auto size-40 rounded-full gradient-bg ring-glow opacity-80"/>
              <div className="mt-3 font-display text-xl">{phase==="in"?"Breathe in…":phase==="hold"?"Hold":"Breathe out…"}</div>
              <button onClick={()=>setCalm(false)} className="mt-3 glass rounded-xl px-3 py-1.5 text-sm">Stop</button>
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-5">
          <h3 className="font-semibold">Journal · Gratitude</h3>
          <textarea value={journal} onChange={(e)=>setJournal(e.target.value)} placeholder="What's on your mind?" rows={4} className="mt-2 w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <div className="mt-2 flex gap-2">
            <button disabled={!journal} onClick={()=>addJournal.mutate("journal")} className="gradient-bg text-black px-3 py-1.5 rounded-xl text-sm">Save journal</button>
            <button disabled={!journal} onClick={()=>addJournal.mutate("gratitude")} className="glass px-3 py-1.5 rounded-xl text-sm">Save as gratitude</button>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-2">Recent mood</h3>
        <div className="flex gap-2 flex-wrap text-sm">
          {(moods.data ?? []).map(m => <span key={m.id} className="glass rounded-full px-3 py-1">{MOODS.find(x=>x.k===m.mood)?.e ?? "•"} {m.mood} · {new Date(m.logged_at).toLocaleDateString()}</span>)}
          {(moods.data??[]).length===0 && <span className="text-muted-foreground">No moods logged.</span>}
        </div>
        <h3 className="font-semibold mt-4 mb-2">Recent entries</h3>
        <ul className="text-sm divide-y divide-white/5">
          {(entries.data ?? []).map(e => <li key={e.id} className="py-2"><span className="text-xs uppercase text-muted-foreground mr-2">{e.kind}</span>{e.content}</li>)}
          {(entries.data??[]).length===0 && <li className="py-2 text-muted-foreground">No entries.</li>}
        </ul>
      </GlassCard>
    </div>
  );
}