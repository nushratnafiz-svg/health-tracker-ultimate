import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useEffect, useState } from "react";
import { Compass, Plus, Minus, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/islamic")({
  head: () => ({ meta: [{ title: "Islamic — Health Tracer" }] }),
  component: IslamicPage,
});

const PRAYERS = ["Fajr","Dhuhr","Asr","Maghrib","Isha"] as const;

function IslamicPage() {
  const { user } = useAuth();
  const uid = user!.id;
  const qc = useQueryClient();
  const today = new Date().toISOString().slice(0,10);
  const [times, setTimes] = useState<Record<string,string> | null>(null);
  const [qibla, setQibla] = useState<number | null>(null);
  const [tasbih, setTasbih] = useState<number>(() => Number(localStorage.getItem("tasbih")||0));

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const r = await fetch(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=2`).then(r=>r.json());
        setTimes(r?.data?.timings);
      } catch {}
      // Qibla bearing to Mecca
      const φ1 = latitude*Math.PI/180, φ2 = 21.4225*Math.PI/180;
      const Δλ = (39.8262 - longitude)*Math.PI/180;
      const y = Math.sin(Δλ)*Math.cos(φ2);
      const x = Math.cos(φ1)*Math.sin(φ2) - Math.sin(φ1)*Math.cos(φ2)*Math.cos(Δλ);
      const θ = Math.atan2(y, x);
      setQibla((θ*180/Math.PI + 360) % 360);
    });
  }, []);

  const completed = useQuery({ queryKey:["prayers", uid, today], queryFn: async () => (await supabase.from("prayer_logs").select("prayer").eq("date", today)).data ?? [] });
  const toggle = useMutation({
    mutationFn: async (p: string) => {
      const already = (completed.data ?? []).find(c => c.prayer === p);
      if (already) {
        await supabase.from("prayer_logs").delete().eq("user_id", uid).eq("prayer", p).eq("date", today);
      } else {
        await supabase.from("prayer_logs").insert({ user_id: uid, prayer: p, date: today });
      }
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["prayers"]}); qc.invalidateQueries({queryKey:["today"]}); }
  });

  useEffect(()=>{ localStorage.setItem("tasbih", String(tasbih)); }, [tasbih]);

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Islamic <span className="gradient-text">companion</span></h1>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard className="p-5">
          <h3 className="font-semibold mb-3">Today's prayers</h3>
          {!times && <p className="text-sm text-muted-foreground">Allow location to load prayer times.</p>}
          <div className="space-y-2">
            {PRAYERS.map(p => {
              const done = (completed.data ?? []).some(c => c.prayer === p);
              return (
                <div key={p} className="glass rounded-xl p-3 flex items-center justify-between">
                  <div><div className="font-medium">{p}</div><div className="text-xs text-muted-foreground">{times?.[p] ?? "—"}</div></div>
                  <button onClick={()=>toggle.mutate(p)} className={`px-3 py-1.5 rounded-lg text-sm ${done?"gradient-bg text-black":"glass"}`}>{done?"Completed":"Mark done"}</button>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard className="p-5 text-center">
            <h3 className="font-semibold flex items-center justify-center gap-2"><Compass className="size-4"/> Qibla</h3>
            {qibla === null ? <p className="text-sm text-muted-foreground mt-2">Allow location for Qibla direction.</p> : (
              <>
                <div className="mt-4 mx-auto size-40 rounded-full glass relative flex items-center justify-center">
                  <div className="absolute top-2 text-xs">N</div>
                  <div style={{transform:`rotate(${qibla}deg)`}} className="absolute h-32 w-1 origin-center">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full gradient-bg ring-glow"/>
                  </div>
                </div>
                <p className="mt-3 text-sm">Mecca bearing: <b>{Math.round(qibla)}°</b></p>
              </>
            )}
          </GlassCard>

          <GlassCard className="p-5 text-center">
            <h3 className="font-semibold">Tasbih counter</h3>
            <div className="mt-3 font-display text-5xl font-bold gradient-text">{tasbih}</div>
            <div className="mt-4 flex justify-center gap-2">
              <button onClick={()=>setTasbih(t=>Math.max(0,t-1))} className="glass rounded-xl p-3"><Minus className="size-4"/></button>
              <button onClick={()=>setTasbih(t=>t+1)} className="gradient-bg text-black rounded-xl px-6 py-3 ring-glow"><Plus className="size-4"/></button>
              <button onClick={()=>setTasbih(0)} className="glass rounded-xl p-3"><RotateCcw className="size-4"/></button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

void toast;