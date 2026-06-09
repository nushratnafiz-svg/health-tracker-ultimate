import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { Phone, Plus, Trash2, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/emergency")({
  head: () => ({ meta: [{ title: "Emergency — Health Tracer" }] }),
  component: EmergencyPage,
});

function EmergencyPage() {
  const { user } = useAuth(); const uid = user!.id; const qc = useQueryClient();
  const [c, setC] = useState({ name:"", phone:"", relationship:"" });
  const profile = useQuery({ queryKey:["profile",uid], queryFn: async () => (await supabase.from("profiles").select("*").eq("id",uid).maybeSingle()).data });
  const contacts = useQuery({ queryKey:["contacts",uid], queryFn: async () => (await supabase.from("emergency_contacts").select("*").order("name")).data ?? [] });
  const addC = useMutation({ mutationFn: async () => { await supabase.from("emergency_contacts").insert({ user_id:uid, ...c }); }, onSuccess: () => { setC({name:"",phone:"",relationship:""}); qc.invalidateQueries({queryKey:["contacts"]}); toast.success("Contact added"); } });
  const delC = useMutation({ mutationFn: async (id:string) => { await supabase.from("emergency_contacts").delete().eq("id",id); }, onSuccess: () => qc.invalidateQueries({queryKey:["contacts"]}) });

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Emergency <span className="gradient-text">ready</span></h1>

      <GlassCard className="p-6 text-center">
        <AlertTriangle className="size-7 mx-auto text-destructive"/>
        <h2 className="mt-2 font-display text-xl">SOS</h2>
        <p className="text-sm text-muted-foreground">Tap to call your local emergency number. In the US dial 911.</p>
        <a href="tel:911" className="mt-3 inline-flex gap-2 bg-destructive text-destructive-foreground font-semibold px-5 py-3 rounded-xl"><Phone className="size-4"/>Call 911</a>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-2">Medical profile</h3>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <div><span className="text-muted-foreground">Blood group:</span> {profile.data?.blood_group ?? "—"}</div>
          <div><span className="text-muted-foreground">Allergies:</span> {profile.data?.allergies ?? "—"}</div>
          <div><span className="text-muted-foreground">Conditions:</span> {profile.data?.conditions ?? "—"}</div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">Edit these in Settings.</p>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Emergency contacts</h3>
        <div className="grid sm:grid-cols-4 gap-2">
          <input value={c.name} onChange={(e)=>setC({...c,name:e.target.value})} placeholder="Name" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <input value={c.phone} onChange={(e)=>setC({...c,phone:e.target.value})} placeholder="Phone" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <input value={c.relationship} onChange={(e)=>setC({...c,relationship:e.target.value})} placeholder="Relationship" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <button onClick={()=>addC.mutate()} disabled={!c.name||!c.phone} className="gradient-bg text-black rounded-xl px-3 py-2 text-sm inline-flex items-center justify-center gap-1"><Plus className="size-4"/>Add</button>
        </div>
        <ul className="mt-3 divide-y divide-white/5 text-sm">
          {(contacts.data ?? []).map(x => (
            <li key={x.id} className="py-2 flex justify-between items-center">
              <span><b>{x.name}</b> · {x.relationship ?? ""} · <a className="underline" href={`tel:${x.phone}`}>{x.phone}</a></span>
              <button onClick={()=>delC.mutate(x.id)} className="text-destructive"><Trash2 className="size-4"/></button>
            </li>
          ))}
          {(contacts.data??[]).length===0 && <li className="py-2 text-muted-foreground">No contacts yet.</li>}
        </ul>
      </GlassCard>
    </div>
  );
}