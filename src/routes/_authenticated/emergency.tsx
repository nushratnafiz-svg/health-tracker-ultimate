import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { Phone, Plus, Trash2, AlertTriangle, MessageSquare, Siren, MapPin, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/emergency")({
  head: () => ({ meta: [{ title: "Emergency — Health Tracer" }] }),
  component: EmergencyPage,
});

function EmergencyPage() {
  const { user } = useAuth(); const uid = user!.id; const qc = useQueryClient();
  const [c, setC] = useState({ name:"", phone:"", relationship:"" });
  const [auto, setAuto] = useState<boolean>(() => (typeof localStorage !== "undefined" && localStorage.getItem("ht-auto-sos") === "1"));
  const [arming, setArming] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [coords, setCoords] = useState<{lat:number;lng:number} | null>(null);

  useEffect(() => { try { localStorage.setItem("ht-auto-sos", auto ? "1" : "0"); } catch {} }, [auto]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, maximumAge: 30_000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  const profile = useQuery({ queryKey:["profile",uid], queryFn: async () => (await supabase.from("profiles").select("*").eq("id",uid).maybeSingle()).data });
  const contacts = useQuery({ queryKey:["contacts",uid], queryFn: async () => (await supabase.from("emergency_contacts").select("*").order("name")).data ?? [] });
  const addC = useMutation({ mutationFn: async () => { await supabase.from("emergency_contacts").insert({ user_id:uid, ...c }); }, onSuccess: () => { setC({name:"",phone:"",relationship:""}); qc.invalidateQueries({queryKey:["contacts"]}); toast.success("Contact added"); } });
  const delC = useMutation({ mutationFn: async (id:string) => { await supabase.from("emergency_contacts").delete().eq("id",id); }, onSuccess: () => qc.invalidateQueries({queryKey:["contacts"]}) });

  const sosBody = () => {
    const name = profile.data?.full_name ?? "I";
    const blood = profile.data?.blood_group ? ` Blood: ${profile.data.blood_group}.` : "";
    const loc = coords ? ` Location: https://maps.google.com/?q=${coords.lat},${coords.lng}` : "";
    return `SOS! ${name} needs urgent help.${blood}${loc}`;
  };

  const smsHref = (phone: string) => {
    const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
    return `sms:${phone}${sep}body=${encodeURIComponent(sosBody())}`;
  };

  const triggerAutoSos = () => {
    if (arming) return;
    setArming(true); setCountdown(5);
    const tick = setInterval(() => {
      setCountdown((s) => {
        if (s <= 1) {
          clearInterval(tick);
          setArming(false);
          const list = contacts.data ?? [];
          if (list.length === 0) { toast.error("Add an emergency contact first"); return 0; }
          // SMS every contact via tel/sms intents (uses phone SIM)
          list.forEach((x, i) => {
            setTimeout(() => { try { window.location.href = smsHref(x.phone); } catch {} }, i * 800);
          });
          // Then place a call to the first contact
          setTimeout(() => { try { window.location.href = `tel:${list[0].phone}`; } catch {} }, list.length * 800 + 200);
          toast.success("SOS sent to contacts");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Emergency <span className="gradient-text">ready</span></h1>

      <GlassCard className="p-5 bg-destructive/10 border-destructive/40">
        <div className="flex items-center gap-2"><Siren className="size-6 text-destructive"/><h2 className="font-display text-xl">National hotlines</h2></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          {[{n:"999",l:"All-in-one"},{n:"10921",l:"Ambulance"},{n:"102",l:"Fire"},{n:"911",l:"US"}].map(x => (
            <a key={x.n} href={`tel:${x.n}`} className="rounded-xl bg-destructive text-destructive-foreground font-semibold px-3 py-3 text-center">
              <div className="text-lg leading-none">{x.n}</div>
              <div className="text-[10px] opacity-80 mt-1">{x.l}</div>
            </a>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><Zap className="size-5 text-primary"/><h3 className="font-semibold">Auto SOS</h3></div>
            <p className="text-xs text-muted-foreground mt-1">When armed, the big button starts a 5-second countdown then auto-texts every contact with your live location and dials the first one.</p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={auto} onChange={(e)=>setAuto(e.target.checked)} className="size-4 accent-primary"/>Arm
          </label>
        </div>
        <button
          disabled={!auto || arming}
          onClick={triggerAutoSos}
          className={`mt-4 w-full rounded-2xl py-6 font-display text-2xl font-bold transition-all ${auto ? "bg-destructive text-destructive-foreground hover:scale-[1.01]" : "bg-white/5 text-muted-foreground"}`}
        >
          {arming ? `Sending in ${countdown}…  (tap any contact to cancel by reload)` : "TRIGGER SOS"}
        </button>
        <div className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
          <MapPin className="size-3"/>{coords ? `Live location ready (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})` : "Waiting for location permission…"}
        </div>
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
            <li key={x.id} className="py-2 flex justify-between items-center gap-2">
              <span className="min-w-0 truncate"><b>{x.name}</b> · <span className="text-muted-foreground">{x.relationship ?? ""}</span> · <span className="font-mono text-xs">{x.phone}</span></span>
              <div className="flex items-center gap-1 shrink-0">
                <a href={`tel:${x.phone}`} title="Call (uses your SIM)" className="size-9 rounded-lg gradient-bg text-black flex items-center justify-center"><Phone className="size-4"/></a>
                <a href={smsHref(x.phone)} title="Send SOS SMS" className="size-9 rounded-lg bg-destructive text-destructive-foreground flex items-center justify-center"><MessageSquare className="size-4"/></a>
                <button onClick={()=>delC.mutate(x.id)} title="Remove" className="size-9 rounded-lg bg-white/5 text-destructive flex items-center justify-center"><Trash2 className="size-4"/></button>
              </div>
            </li>
          ))}
          {(contacts.data??[]).length===0 && <li className="py-2 text-muted-foreground">No contacts yet.</li>}
        </ul>
        <p className="text-[11px] text-muted-foreground mt-3">Calls &amp; SMS go through your phone's SIM — no extra setup. On a desktop browser these open your default call/SMS app.</p>
      </GlassCard>
    </div>
  );
}