import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { Search, Star, Phone, MessageCircle, UserPlus, Calendar, Shield, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/caretakers")({
  head: () => ({ meta: [{ title: "Caretakers — Health Tracer" }] }),
  component: CaretakersPage,
});

const ROLES = [
  { v: "caretaker", l: "Caretaker" },
  { v: "nurse", l: "Nurse" },
  { v: "babysitter", l: "Babysitter" },
  { v: "physio", l: "Physiotherapist" },
  { v: "elder_care", l: "Elder Care" },
] as const;

function CaretakersPage() {
  const { user } = useAuth();
  const uid = user!.id;
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<string>("all");
  const [city, setCity] = useState("");
  const [tab, setTab] = useState<"browse" | "register" | "bookings">("browse");

  const list = useQuery({
    queryKey: ["caretakers"],
    queryFn: async () => (await supabase.from("caretakers").select("*").eq("suspended", false).order("rating_avg", { ascending: false })).data ?? [],
  });
  const myProfile = useQuery({
    queryKey: ["my-caretaker", uid],
    queryFn: async () => (await supabase.from("caretakers").select("*").eq("user_id", uid).maybeSingle()).data,
  });
  const myBookings = useQuery({
    queryKey: ["my-bookings", uid],
    queryFn: async () => (await supabase.from("caretaker_bookings").select("*, caretakers(*)").eq("client_id", uid).order("created_at",{ascending:false})).data ?? [],
  });

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const cc = city.trim().toLowerCase();
    return (list.data ?? []).filter((c: any) =>
      (role === "all" || c.role === role) &&
      (!cc || c.city?.toLowerCase().includes(cc)) &&
      (!qq || [c.name, c.bio, c.area, (c.languages || []).join(" ")].join(" ").toLowerCase().includes(qq))
    );
  }, [list.data, q, role, city]);

  const [booking, setBooking] = useState<any | null>(null);

  return (
    <div className="space-y-5 max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold gradient-text">Caretakers, Nurses & Babysitters</h1>
          <p className="text-sm text-muted-foreground mt-1">Book verified care. Self-register as a provider — bad ratings auto-suspend accounts.</p>
        </div>
        <div className="flex gap-1 glass rounded-xl p-1 text-sm">
          {(["browse","register","bookings"] as const).map(t => (
            <button key={t} onClick={()=>setTab(t)} className={`px-3 py-1.5 rounded-lg ${tab===t?"gradient-bg text-black":""}`}>{t}</button>
          ))}
        </div>
      </header>

      {tab === "browse" && (
        <>
          <div className="grid sm:grid-cols-4 gap-2">
            <div className="sm:col-span-2 flex items-center gap-2 glass rounded-xl px-3">
              <Search className="size-4 text-muted-foreground"/>
              <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search name, skills, language…" className="flex-1 bg-transparent py-2 text-sm outline-none"/>
            </div>
            <select value={role} onChange={(e)=>setRole(e.target.value)} className="glass rounded-xl px-3 py-2 text-sm">
              <option value="all" className="bg-background">All roles</option>
              {ROLES.map(r => <option key={r.v} value={r.v} className="bg-background">{r.l}</option>)}
            </select>
            <input value={city} onChange={(e)=>setCity(e.target.value)} placeholder="City (Dhaka, Dimla…)" className="glass rounded-xl px-3 py-2 text-sm outline-none"/>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((c: any) => (
              <GlassCard key={c.id} className="p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{c.role.replace("_"," ")} · {c.experience_years || 0}y exp</div>
                    <div className="text-xs text-muted-foreground">{c.city}{c.area?` · ${c.area}`:""}</div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-amber-400 text-sm"><Star className="size-3 fill-current"/> {Number(c.rating_avg).toFixed(1)} <span className="text-[10px] text-muted-foreground">({c.rating_count})</span></div>
                    <div className="text-xs font-mono text-primary">৳{Number(c.hourly_rate).toFixed(0)}/hr</div>
                  </div>
                </div>
                {c.bio && <p className="text-xs text-muted-foreground line-clamp-2">{c.bio}</p>}
                {(c.languages?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {c.languages.map((l: string) => <span key={l} className="text-[10px] px-2 py-0.5 rounded-full bg-accent/20">{l}</span>)}
                  </div>
                )}
                <div className="flex gap-1 mt-1">
                  <a href={`tel:${c.phone}`} className="square-btn glass gap-1 text-xs flex-1"><Phone className="size-3"/>Call</a>
                  <a href={`sms:${c.phone}`} className="square-btn glass gap-1 text-xs flex-1"><MessageCircle className="size-3"/>SMS</a>
                  <button onClick={()=>setBooking(c)} className="square-btn gradient-bg text-black gap-1 text-xs flex-1"><Calendar className="size-3"/>Book</button>
                </div>
              </GlassCard>
            ))}
            {filtered.length === 0 && <div className="col-span-full text-center text-sm text-muted-foreground py-10">No caretakers match yet. Be the first to register!</div>}
          </div>
        </>
      )}

      {tab === "register" && <RegisterForm uid={uid} existing={myProfile.data} onDone={()=>{ qc.invalidateQueries({queryKey:["my-caretaker"]}); qc.invalidateQueries({queryKey:["caretakers"]}); }}/>}

      {tab === "bookings" && (
        <div className="space-y-2">
          {(myBookings.data ?? []).length === 0 && <div className="text-sm text-muted-foreground">No bookings yet.</div>}
          {(myBookings.data ?? []).map((b: any) => (
            <GlassCard key={b.id} className="p-3 flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{b.caretakers?.name} <span className="text-xs text-muted-foreground capitalize">· {b.caretakers?.role}</span></div>
                <div className="text-xs text-muted-foreground">{new Date(b.start_at).toLocaleString()} · {b.hours}h</div>
                {b.notes && <div className="text-xs text-muted-foreground italic">"{b.notes}"</div>}
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${b.status==="accepted"?"bg-emerald-500/20 text-emerald-300":b.status==="rejected"?"bg-destructive/20 text-destructive":"bg-amber-500/20 text-amber-300"}`}>{b.status}</span>
            </GlassCard>
          ))}
        </div>
      )}

      {booking && <BookingModal caretaker={booking} uid={uid} onClose={()=>setBooking(null)} onBooked={()=>{ setBooking(null); qc.invalidateQueries({queryKey:["my-bookings"]}); }}/>}
    </div>
  );
}

function RegisterForm({ uid, existing, onDone }: { uid: string; existing: any; onDone: () => void }) {
  const [f, setF] = useState({
    name: existing?.name ?? "",
    role: existing?.role ?? "caretaker",
    city: existing?.city ?? "",
    area: existing?.area ?? "",
    phone: existing?.phone ?? "",
    hourly_rate: existing?.hourly_rate ?? 200,
    experience_years: existing?.experience_years ?? 1,
    bio: existing?.bio ?? "",
    languages: (existing?.languages ?? []).join(", "),
    available: existing?.available ?? true,
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload: any = {
        user_id: uid,
        name: f.name, role: f.role, city: f.city, area: f.area, phone: f.phone,
        hourly_rate: Number(f.hourly_rate), experience_years: Number(f.experience_years),
        bio: f.bio, available: f.available,
        languages: f.languages.split(",").map((s: string) => s.trim()).filter(Boolean),
      };
      if (existing) {
        const { error } = await supabase.from("caretakers").update(payload).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("caretakers").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { toast.success(existing ? "Profile updated" : "Registered as provider"); onDone(); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <GlassCard className="p-5 space-y-3 max-w-2xl">
      <h2 className="font-semibold flex items-center gap-2"><UserPlus className="size-4"/> {existing ? "Edit your provider profile" : "Register as a provider"}</h2>
      <p className="text-xs text-muted-foreground">No admin approval needed. Clients with 3+ low ratings will auto-suspend your profile.</p>
      <div className="grid sm:grid-cols-2 gap-2">
        <Input label="Full name" v={f.name} on={(v)=>setF({...f,name:v})}/>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Role</label>
          <select value={f.role} onChange={(e)=>setF({...f,role:e.target.value})} className="w-full glass rounded-xl px-3 py-2 text-sm">
            {ROLES.map(r => <option key={r.v} value={r.v} className="bg-background">{r.l}</option>)}
          </select>
        </div>
        <Input label="City" v={f.city} on={(v)=>setF({...f,city:v})}/>
        <Input label="Area" v={f.area} on={(v)=>setF({...f,area:v})}/>
        <Input label="Phone (+880…)" v={f.phone} on={(v)=>setF({...f,phone:v})}/>
        <Input label="Hourly rate (৳)" v={String(f.hourly_rate)} on={(v)=>setF({...f,hourly_rate:Number(v)})}/>
        <Input label="Experience (years)" v={String(f.experience_years)} on={(v)=>setF({...f,experience_years:Number(v)})}/>
        <Input label="Languages (comma-separated)" v={f.languages} on={(v)=>setF({...f,languages:v})}/>
      </div>
      <textarea value={f.bio} onChange={(e)=>setF({...f,bio:e.target.value})} placeholder="Short bio, skills, certifications…" rows={3} className="w-full glass rounded-xl px-3 py-2 text-sm"/>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.available} onChange={(e)=>setF({...f,available:e.target.checked})}/> Currently available for bookings</label>
      <button disabled={save.isPending} onClick={()=>save.mutate()} className="gradient-bg text-black rounded-xl px-4 py-2 text-sm font-semibold">
        {save.isPending ? "Saving…" : existing ? "Update profile" : "Register"}
      </button>
      {existing?.suspended && <div className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="size-3"/> Your account is suspended due to low ratings.</div>}
      <div className="text-[11px] text-muted-foreground flex items-center gap-1"><Shield className="size-3"/> Be honest in your bio. Misrepresentation may result in suspension.</div>
    </GlassCard>
  );
}

function Input({ label, v, on }: { label: string; v: string; on: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      <input value={v} onChange={(e)=>on(e.target.value)} className="w-full glass rounded-xl px-3 py-2 text-sm outline-none"/>
    </div>
  );
}

function BookingModal({ caretaker, uid, onClose, onBooked }: { caretaker: any; uid: string; onClose: () => void; onBooked: () => void }) {
  const [start, setStart] = useState(() => { const d = new Date(); d.setHours(d.getHours()+2, 0, 0, 0); return d.toISOString().slice(0,16); });
  const [hours, setHours] = useState(2);
  const [notes, setNotes] = useState("");
  const book = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("caretaker_bookings").insert({
        caretaker_id: caretaker.id, client_id: uid, start_at: new Date(start).toISOString(), hours, notes,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Booking sent — provider will confirm"); onBooked(); },
    onError: (e: any) => toast.error(e.message),
  });
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <GlassCard className="max-w-md w-full p-5 space-y-3" onClick={(e)=>e.stopPropagation()}>
        <h3 className="font-semibold">Book {caretaker.name}</h3>
        <p className="text-xs text-muted-foreground">৳{caretaker.hourly_rate}/hr · {caretaker.city}</p>
        <input type="datetime-local" value={start} onChange={(e)=>setStart(e.target.value)} className="w-full glass rounded-xl px-3 py-2 text-sm"/>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">Hours</label>
          <input type="number" min={1} max={24} value={hours} onChange={(e)=>setHours(Number(e.target.value))} className="w-20 glass rounded-xl px-3 py-2 text-sm"/>
          <div className="text-sm font-mono ml-auto">Est. ৳{Number(caretaker.hourly_rate)*hours}</div>
        </div>
        <textarea value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Notes (address, patient details…)" rows={3} className="w-full glass rounded-xl px-3 py-2 text-sm"/>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 glass rounded-xl px-3 py-2 text-sm">Cancel</button>
          <button disabled={book.isPending} onClick={()=>book.mutate()} className="flex-1 gradient-bg text-black rounded-xl px-3 py-2 text-sm font-semibold">{book.isPending?"Booking…":"Confirm booking"}</button>
        </div>
      </GlassCard>
    </div>
  );
}