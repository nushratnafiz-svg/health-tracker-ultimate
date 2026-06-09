import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useState } from "react";
import { toast } from "sonner";
import { Bell, Pill, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/calendar")({
  head: () => ({ meta: [{ title: "Calendar & Reminders — Health Tracer" }] }),
  component: CalendarPage,
});

function CalendarPage() {
  const { user } = useAuth(); const uid = user!.id; const qc = useQueryClient();
  const [r, setR] = useState({ kind:"water", label:"", time_of_day:"08:00" });
  const [m, setM] = useState({ name:"", dose:"", schedule:"" });

  const reminders = useQuery({ queryKey:["rem",uid], queryFn: async () => (await supabase.from("reminders").select("*").order("created_at",{ascending:false})).data ?? [] });
  const meds = useQuery({ queryKey:["meds",uid], queryFn: async () => (await supabase.from("medications").select("*").order("name")).data ?? [] });

  const addR = useMutation({ mutationFn: async () => { await supabase.from("reminders").insert({ user_id:uid, ...r }); }, onSuccess: () => { setR({kind:"water",label:"",time_of_day:"08:00"}); qc.invalidateQueries({queryKey:["rem"]}); toast.success("Reminder added"); } });
  const delR = useMutation({ mutationFn: async (id:string)=>{ await supabase.from("reminders").delete().eq("id",id); }, onSuccess: ()=> qc.invalidateQueries({queryKey:["rem"]}) });
  const addM = useMutation({ mutationFn: async () => { await supabase.from("medications").insert({ user_id:uid, ...m }); }, onSuccess: () => { setM({name:"",dose:"",schedule:""}); qc.invalidateQueries({queryKey:["meds"]}); toast.success("Medication added"); } });

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Calendar & <span className="gradient-text">reminders</span></h1>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Bell className="size-4 text-accent"/>Reminders</h3>
        <div className="grid sm:grid-cols-4 gap-2">
          <select value={r.kind} onChange={(e)=>setR({...r,kind:e.target.value})} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
            {["water","meal","exercise","walk","sleep","prayer","study","medication","weight"].map(k=><option key={k}>{k}</option>)}
          </select>
          <input value={r.label} onChange={(e)=>setR({...r,label:e.target.value})} placeholder="Label" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 sm:col-span-2"/>
          <input type="time" value={r.time_of_day} onChange={(e)=>setR({...r,time_of_day:e.target.value})} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <button onClick={()=>addR.mutate()} disabled={!r.label} className="gradient-bg text-black rounded-xl px-3 py-2 text-sm sm:col-span-4 inline-flex items-center justify-center gap-1"><Plus className="size-4"/>Add reminder</button>
        </div>
        <ul className="mt-3 divide-y divide-white/5 text-sm">
          {(reminders.data ?? []).map(x => <li key={x.id} className="py-2 flex justify-between"><span>{x.time_of_day ?? "—"} · {x.kind} — {x.label}</span><button onClick={()=>delR.mutate(x.id)} className="text-destructive"><Trash2 className="size-4"/></button></li>)}
        </ul>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Pill className="size-4 text-accent"/>Medications</h3>
        <div className="grid sm:grid-cols-4 gap-2">
          <input value={m.name} onChange={(e)=>setM({...m,name:e.target.value})} placeholder="Name" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <input value={m.dose} onChange={(e)=>setM({...m,dose:e.target.value})} placeholder="Dose" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <input value={m.schedule} onChange={(e)=>setM({...m,schedule:e.target.value})} placeholder="Schedule (e.g. 2× daily)" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <button onClick={()=>addM.mutate()} disabled={!m.name} className="gradient-bg text-black rounded-xl px-3 py-2 text-sm">Add</button>
        </div>
        <ul className="mt-3 divide-y divide-white/5 text-sm">
          {(meds.data ?? []).map(x => <li key={x.id} className="py-2 flex justify-between"><span><b>{x.name}</b> · {x.dose} · {x.schedule}</span></li>)}
        </ul>
      </GlassCard>
    </div>
  );
}