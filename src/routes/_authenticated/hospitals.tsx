import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Hospital, Phone, MapPin, Search, Stethoscope, AlertTriangle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/hospitals")({
  head: () => ({ meta: [{ title: "Hospitals — Health Tracer" }] }),
  component: HospitalsPage,
});

type H = {
  name: string; nameBn?: string; city: string; type: "Public" | "Private" | "Specialized";
  phone: string; specialties: string[]; rating: number; consult: string; lat?: number; lng?: number;
};

const HOSPITALS: H[] = [
  { name: "Dhaka Medical College Hospital", nameBn: "ঢাকা মেডিকেল কলেজ হাসপাতাল", city: "Dhaka", type: "Public", phone: "+88029661064", specialties: ["Emergency","General","Surgery","Cardiology"], rating: 4.2, consult: "Free–৳200", lat: 23.7257, lng: 90.3974 },
  { name: "Bangabandhu Sheikh Mujib Medical University (BSMMU)", nameBn: "বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয়", city: "Dhaka", type: "Public", phone: "+88029661051", specialties: ["All specialties","Research"], rating: 4.3, consult: "৳300", lat: 23.7387, lng: 90.3961 },
  { name: "National Institute of Cardiovascular Diseases (NICVD)", city: "Dhaka", type: "Specialized", phone: "+88029661062", specialties: ["Cardiology","Heart Surgery"], rating: 4.4, consult: "৳200", lat: 23.7404, lng: 90.4007 },
  { name: "National Institute of Mental Health", city: "Dhaka", type: "Specialized", phone: "+880248114842", specialties: ["Psychiatry","Mental Health"], rating: 4.1, consult: "৳200" },
  { name: "Square Hospitals Ltd.", nameBn: "স্কয়ার হাসপাতাল", city: "Dhaka", type: "Private", phone: "+8801713141447", specialties: ["Cardiology","Oncology","Neurology","Surgery"], rating: 4.6, consult: "৳1500", lat: 23.7563, lng: 90.3777 },
  { name: "United Hospital Limited", city: "Dhaka", type: "Private", phone: "+88028836444", specialties: ["Cardiac","Cancer","Orthopedics"], rating: 4.5, consult: "৳1500" },
  { name: "Evercare Hospital Dhaka", city: "Dhaka", type: "Private", phone: "+8801714031902", specialties: ["Multi-specialty","Transplant"], rating: 4.6, consult: "৳1500" },
  { name: "Labaid Specialized Hospital", city: "Dhaka", type: "Private", phone: "+8801766662222", specialties: ["Cardiology","Diabetes","Surgery"], rating: 4.4, consult: "৳1200" },
  { name: "Ibn Sina Hospital", city: "Dhaka", type: "Private", phone: "+88029128181", specialties: ["General","Surgery","Diagnostics"], rating: 4.2, consult: "৳1000" },
  { name: "Holy Family Red Crescent Medical College Hospital", city: "Dhaka", type: "Private", phone: "+8809610001100", specialties: ["General","Maternity"], rating: 4.0, consult: "৳800" },
  { name: "Birdem General Hospital", city: "Dhaka", type: "Specialized", phone: "+88029661551", specialties: ["Diabetes","Endocrinology"], rating: 4.3, consult: "৳400" },
  { name: "Chittagong Medical College Hospital", nameBn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল", city: "Chittagong", type: "Public", phone: "+880312501758", specialties: ["Emergency","General"], rating: 4.1, consult: "Free–৳200" },
  { name: "Imperial Hospital Chattogram", city: "Chittagong", type: "Private", phone: "+8801708180001", specialties: ["Multi-specialty"], rating: 4.5, consult: "৳1200" },
  { name: "Rajshahi Medical College Hospital", city: "Rajshahi", type: "Public", phone: "+880721772150", specialties: ["General","Emergency"], rating: 4.0, consult: "Free–৳200" },
  { name: "Sylhet MAG Osmani Medical College Hospital", city: "Sylhet", type: "Public", phone: "+880821713667", specialties: ["General","Emergency"], rating: 4.0, consult: "Free–৳200" },
  { name: "Khulna Medical College Hospital", city: "Khulna", type: "Public", phone: "+880417610350", specialties: ["General"], rating: 4.0, consult: "Free–৳200" },
  { name: "Rangpur Medical College Hospital", city: "Rangpur", type: "Public", phone: "+88052162288", specialties: ["General","Emergency"], rating: 4.0, consult: "Free–৳200" },
  { name: "Mymensingh Medical College Hospital", city: "Mymensingh", type: "Public", phone: "+880916651211", specialties: ["General"], rating: 4.0, consult: "Free–৳200" },
  { name: "Barisal Sher-e-Bangla Medical College Hospital", city: "Barisal", type: "Public", phone: "+88043161825", specialties: ["General"], rating: 4.0, consult: "Free–৳200" },
  { name: "ICDDR,B Dhaka Hospital", city: "Dhaka", type: "Specialized", phone: "+88029827001", specialties: ["Diarrhoea","Infectious Diseases"], rating: 4.7, consult: "Free" },
];

function HospitalsPage() {
  const { t, lang } = useI18n();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"All"|"Public"|"Private"|"Specialized">("All");

  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return HOSPITALS.filter(h =>
      (filter === "All" || h.type === filter) &&
      (!qq || h.name.toLowerCase().includes(qq) || (h.nameBn ?? "").includes(qq) || h.city.toLowerCase().includes(qq) ||
        h.specialties.some(s => s.toLowerCase().includes(qq)))
    );
  }, [q, filter]);

  return (
    <div className="space-y-5 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><Hospital className="size-7 text-primary"/> <span className="gradient-text">{t("hospitals")}</span></h1>
        <p className="text-sm text-muted-foreground mt-1">Bangladesh — public, private & specialized hospitals with direct call, specialties & average consultation fees.</p>
      </header>

      <GlassCard className="p-4 bg-destructive/10 border-destructive/40 flex items-center gap-3">
        <AlertTriangle className="size-5 text-destructive shrink-0"/>
        <div className="text-sm flex-1">National Emergency (BD): <b>999</b> · Ambulance hotline: <b>10921</b> · Fire: <b>102</b></div>
        <a href="tel:999" className="square-btn gradient-bg text-black w-auto px-4">{t("call")} 999</a>
      </GlassCard>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 glass rounded-xl px-3">
          <Search className="size-4 text-muted-foreground"/>
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder={t("searchHospitals")} className="flex-1 bg-transparent py-2 text-sm outline-none"/>
        </div>
        <div className="flex gap-1">
          {(["All","Public","Private","Specialized"] as const).map(f => (
            <button key={f} onClick={()=>setFilter(f)} className={`square-btn px-3 ${filter===f ? "gradient-bg text-black" : "glass"}`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((h) => (
          <GlassCard key={h.name} className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold leading-tight">{lang === "bn" && h.nameBn ? h.nameBn : h.name}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="size-3"/>{h.city} · {h.type}</div>
              </div>
              <span className="text-xs px-2 py-1 rounded-md bg-accent/20 text-accent-foreground">★ {h.rating}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {h.specialties.slice(0,4).map(s => <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary"><Stethoscope className="size-3 inline mr-0.5"/>{s}</span>)}
            </div>
            <div className="text-xs text-muted-foreground">Consult: {h.consult}</div>
            <div className="flex gap-2 mt-1">
              <a href={`tel:${h.phone}`} className="square-btn gradient-bg text-black flex-1 gap-1"><Phone className="size-4"/>{t("call")}</a>
              <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + h.city)}`} className="square-btn glass flex-1 gap-1"><MapPin className="size-4"/>{t("directions")}</a>
            </div>
          </GlassCard>
        ))}
        {list.length === 0 && <div className="text-sm text-muted-foreground col-span-full text-center py-8">No hospitals match your search.</div>}
      </div>
    </div>
  );
}