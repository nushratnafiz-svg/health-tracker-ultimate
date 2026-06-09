import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useState } from "react";
import { toast } from "sonner";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/_authenticated/health")({
  head: () => ({ meta: [{ title: "Health — Health Tracer" }] }),
  component: HealthPage,
});

const TYPES = ["steps","heart_rate","spo2","weight","blood_pressure","distance","calories_burned","stress"] as const;

function HealthPage() {
  const { user } = useAuth();
  const uid = user!.id;
  const qc = useQueryClient();
  const [type, setType] = useState<typeof TYPES[number]>("steps");
  const [value, setValue] = useState("");
  const [value2, setValue2] = useState("");

  const logs = useQuery({
    queryKey: ["health", uid, type],
    queryFn: async () => {
      const { data } = await supabase.from("health_logs").select("*").eq("type", type).order("logged_at",{ascending:false}).limit(30);
      return data ?? [];
    },
  });

  const add = useMutation({
    mutationFn: async () => {
      const payload: any = { user_id: uid, type, value: Number(value) };
      if (type === "blood_pressure") payload.value2 = Number(value2);
      const { error } = await supabase.from("health_logs").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => { setValue(""); setValue2(""); qc.invalidateQueries({queryKey:["health"]}); qc.invalidateQueries({queryKey:["today"]}); toast.success("Logged"); },
    onError: (e) => toast.error(String(e)),
  });

  const chart = (logs.data ?? []).slice().reverse().map((r) => ({ t: new Date(r.logged_at).toLocaleDateString(), v: Number(r.value) }));

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Health <span className="gradient-text">tracking</span></h1>
      <GlassCard className="p-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)} className={`px-3 py-1.5 text-xs rounded-full ${type===t?"gradient-bg text-black":"glass text-muted-foreground"}`}>{t.replace(/_/g," ")}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 items-end">
          <input value={value} onChange={(e)=>setValue(e.target.value)} type="number" placeholder={`Enter ${type}`} className="rounded-xl bg-white/5 px-3 py-2 text-sm outline-none ring-1 ring-white/10 focus:ring-primary" />
          {type==="blood_pressure" && <input value={value2} onChange={(e)=>setValue2(e.target.value)} type="number" placeholder="Diastolic" className="rounded-xl bg-white/5 px-3 py-2 text-sm outline-none ring-1 ring-white/10 focus:ring-primary" />}
          <button disabled={!value||add.isPending} onClick={()=>add.mutate()} className="gradient-bg text-black font-semibold px-4 py-2 rounded-xl ring-glow">Log</button>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Last 30 entries</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chart}>
              <XAxis dataKey="t" stroke="#999" fontSize={10} />
              <YAxis stroke="#999" fontSize={10} />
              <Tooltip contentStyle={{background:"#111", border:"1px solid #333", borderRadius:8}} />
              <Line type="monotone" dataKey="v" stroke="url(#g)" strokeWidth={2} dot={false} />
              <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0%" stopColor="var(--neon-blue)"/><stop offset="100%" stopColor="var(--neon-green)"/></linearGradient></defs>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Recent logs</h3>
        <ul className="text-sm space-y-1">
          {(logs.data ?? []).map((l) => (
            <li key={l.id} className="flex justify-between border-b border-white/5 py-2">
              <span>{new Date(l.logged_at).toLocaleString()}</span>
              <span className="font-mono">{l.value}{l.value2?`/${l.value2}`:""}</span>
            </li>
          ))}
          {(logs.data ?? []).length === 0 && <li className="text-muted-foreground">No entries yet.</li>}
        </ul>
      </GlassCard>
    </div>
  );
}