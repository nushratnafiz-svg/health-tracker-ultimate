import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useState } from "react";
import { toast } from "sonner";
import { Award, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/goals")({
  head: () => ({ meta: [{ title: "Goals — Health Tracer" }] }),
  component: GoalsPage,
});

const BADGES = [
  { name: "Step Master", desc: "Hit 10,000 steps in a day" },
  { name: "Hydration Hero", desc: "Reach your water goal 7 days" },
  { name: "Prayer Champion", desc: "5 prayers · 7 days streak" },
  { name: "Study Legend", desc: "10h focused study in a week" },
  { name: "Fitness Pro", desc: "5 workouts in a week" },
  { name: "Consistency King", desc: "Log every day for a month" },
];

function GoalsPage() {
  const { user } = useAuth(); const uid = user!.id; const qc = useQueryClient();
  const [type, setType] = useState("steps"); const [target, setTarget] = useState(""); const [period, setPeriod] = useState("daily");
  const [habit, setHabit] = useState("");

  const goals = useQuery({ queryKey:["goals",uid], queryFn: async () => (await supabase.from("goals").select("*").order("created_at",{ascending:false})).data ?? [] });
  const habits = useQuery({ queryKey:["habits",uid], queryFn: async () => (await supabase.from("habits").select("*").order("created_at",{ascending:false})).data ?? [] });
  const today = new Date().toISOString().slice(0,10);
  const completions = useQuery({ queryKey:["hc",uid,today], queryFn: async () => (await supabase.from("habit_completions").select("habit_id").eq("date", today)).data ?? [] });

  const addGoal = useMutation({
    mutationFn: async () => { await supabase.from("goals").insert({ user_id: uid, type, target: Number(target), period }); },
    onSuccess: () => { setTarget(""); qc.invalidateQueries({queryKey:["goals"]}); toast.success("Goal added"); }
  });
  const delGoal = useMutation({
    mutationFn: async (id: string) => { await supabase.from("goals").delete().eq("id", id); },
    onSuccess: () => qc.invalidateQueries({queryKey:["goals"]}),
  });
  const addHabit = useMutation({
    mutationFn: async () => { await supabase.from("habits").insert({ user_id: uid, name: habit }); },
    onSuccess: () => { setHabit(""); qc.invalidateQueries({queryKey:["habits"]}); }
  });
  const toggleHabit = useMutation({
    mutationFn: async (hid: string) => {
      const has = (completions.data ?? []).find(c => c.habit_id === hid);
      if (has) await supabase.from("habit_completions").delete().eq("habit_id", hid).eq("date", today);
      else await supabase.from("habit_completions").insert({ user_id: uid, habit_id: hid, date: today });
    },
    onSuccess: () => qc.invalidateQueries({queryKey:["hc"]}),
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Goals · habits · <span className="gradient-text">achievements</span></h1>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">New goal</h3>
        <div className="grid sm:grid-cols-4 gap-2">
          <select value={type} onChange={(e)=>setType(e.target.value)} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
            {["steps","calories","weight","water","sleep","study","prayer","workout"].map(t=><option key={t}>{t}</option>)}
          </select>
          <input type="number" placeholder="Target" value={target} onChange={(e)=>setTarget(e.target.value)} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <select value={period} onChange={(e)=>setPeriod(e.target.value)} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
            {["daily","weekly","monthly"].map(p=><option key={p}>{p}</option>)}
          </select>
          <button onClick={()=>addGoal.mutate()} disabled={!target} className="gradient-bg text-black rounded-xl px-3 py-2 text-sm font-semibold inline-flex items-center justify-center gap-1"><Plus className="size-4"/>Add</button>
        </div>
        <ul className="mt-4 divide-y divide-white/5">
          {(goals.data ?? []).map(g => (
            <li key={g.id} className="py-2 flex justify-between"><span>{g.type} · {g.period} · target {g.target}</span><button onClick={()=>delGoal.mutate(g.id)} className="text-destructive"><Trash2 className="size-4"/></button></li>
          ))}
          {(goals.data??[]).length===0 && <li className="py-2 text-muted-foreground">No goals yet.</li>}
        </ul>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Daily habits</h3>
        <div className="flex gap-2">
          <input value={habit} onChange={(e)=>setHabit(e.target.value)} placeholder="Habit (e.g. read 20 min)" className="flex-1 rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <button disabled={!habit} onClick={()=>addHabit.mutate()} className="gradient-bg text-black rounded-xl px-3 py-2 text-sm">Add</button>
        </div>
        <div className="mt-3 grid sm:grid-cols-2 gap-2">
          {(habits.data ?? []).map(h => {
            const done = (completions.data ?? []).some(c => c.habit_id === h.id);
            return <button key={h.id} onClick={()=>toggleHabit.mutate(h.id)} className={`glass rounded-xl p-3 text-sm text-left flex justify-between items-center ${done?"ring-glow":""}`}>
              <span>{h.name}</span><span className="text-xs">{done?"✓ Today":"Mark"}</span>
            </button>;
          })}
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Award className="size-4 text-accent"/>Badges</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGES.map(b => <div key={b.name} className="glass rounded-xl p-3"><div className="font-semibold">{b.name}</div><div className="text-xs text-muted-foreground">{b.desc}</div></div>)}
        </div>
      </GlassCard>
    </div>
  );
}