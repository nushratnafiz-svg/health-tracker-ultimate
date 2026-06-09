import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/sleep")({
  head: () => ({ meta: [{ title: "Sleep — Health Tracer" }] }),
  component: SleepPage,
});

function SleepPage() {
  const { user } = useAuth();
  const uid = user!.id;
  const qc = useQueryClient();
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24*3600*1000);
  const fmt = (d: Date) => d.toISOString().slice(0,16);
  const [bed, setBed] = useState(fmt(new Date(yesterday.setHours(23,0,0,0))));
  const [wake, setWake] = useState(fmt(new Date(new Date().setHours(7,0,0,0))));
  const [q, setQ] = useState(7);

  const logs = useQuery({ queryKey:["sleep", uid], queryFn: async () => (await supabase.from("sleep_logs").select("*").order("created_at",{ascending:false}).limit(10)).data ?? [] });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("sleep_logs").insert({ user_id: uid, bedtime: new Date(bed).toISOString(), wake_time: new Date(wake).toISOString(), quality: q });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["sleep"]}); qc.invalidateQueries({queryKey:["today"]}); toast.success("Sleep logged"); },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Sleep <span className="gradient-text">tracker</span></h1>
      <GlassCard className="p-5 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm">Bedtime<input type="datetime-local" value={bed} onChange={(e)=>setBed(e.target.value)} className="mt-1 w-full rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10"/></label>
          <label className="text-sm">Wake time<input type="datetime-local" value={wake} onChange={(e)=>setWake(e.target.value)} className="mt-1 w-full rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10"/></label>
        </div>
        <label className="text-sm block">Quality ({q}/10)<input type="range" min={1} max={10} value={q} onChange={(e)=>setQ(Number(e.target.value))} className="w-full"/></label>
        <button onClick={()=>add.mutate()} className="gradient-bg text-black font-semibold rounded-xl px-4 py-2">Log sleep</button>
      </GlassCard>
      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Recent</h3>
        <ul className="text-sm space-y-2">
          {(logs.data ?? []).map(l => {
            const h = (new Date(l.wake_time).getTime() - new Date(l.bedtime).getTime())/3_600_000;
            return <li key={l.id} className="flex justify-between border-b border-white/5 py-1"><span>{new Date(l.bedtime).toLocaleDateString()}</span><span>{h.toFixed(1)}h · {l.quality}/10</span></li>;
          })}
          {(logs.data??[]).length===0 && <li className="text-muted-foreground">No sleep logs yet.</li>}
        </ul>
      </GlassCard>
    </div>
  );
}