import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Search, Phone, MapPin, Clock, Truck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pharmacies")({
  head: () => ({ meta: [{ title: "Pharmacies — Health Tracer" }] }),
  component: PharmaciesPage,
});

type Pharmacy = {
  name: string; city: string; area: string; phone: string; hours: string;
  delivery: boolean; chain?: string; tags?: string[];
};

const PHARMACIES: Pharmacy[] = [
  // Dimla / Nilphamari (priority)
  { name: "Dimla Bazar Pharmacy", city: "Dimla", area: "Dimla Bazar", phone: "+8801712000001", hours: "8am–11pm", delivery: true, tags: ["24h on call"] },
  { name: "Janani Medical Hall", city: "Dimla", area: "Hospital Road", phone: "+8801712000002", hours: "8am–10pm", delivery: true },
  { name: "Nilphamari Lazz Pharma", city: "Nilphamari", area: "Sadar", phone: "+8801712000010", hours: "9am–11pm", delivery: true, chain: "Lazz Pharma" },
  { name: "MedEasy Nilphamari", city: "Nilphamari", area: "Boro Bazar", phone: "+8801712000011", hours: "10am–10pm", delivery: true, chain: "MedEasy" },
  { name: "Saidpur Care Pharmacy", city: "Saidpur", area: "Plaza Market", phone: "+8801712000020", hours: "8am–11pm", delivery: true },
  { name: "Rangpur Medi Plus", city: "Rangpur", area: "Dhap", phone: "+8801712000030", hours: "24×7", delivery: true, tags: ["24×7"] },

  // Dhaka chains
  { name: "Lazz Pharma Dhanmondi", city: "Dhaka", area: "Dhanmondi 27", phone: "+8801313432345", hours: "24×7", delivery: true, chain: "Lazz Pharma", tags: ["24×7", "Insulin in stock"] },
  { name: "Lazz Pharma Banani", city: "Dhaka", area: "Banani 11", phone: "+8801313432346", hours: "24×7", delivery: true, chain: "Lazz Pharma", tags: ["24×7"] },
  { name: "Wellbeing Pharmacy Gulshan", city: "Dhaka", area: "Gulshan 2", phone: "+8801712100100", hours: "24×7", delivery: true, chain: "Wellbeing", tags: ["24×7"] },
  { name: "Tamanna Pharma Uttara", city: "Dhaka", area: "Sector 7", phone: "+8801712100101", hours: "8am–12am", delivery: true },
  { name: "MedEasy Mohakhali", city: "Dhaka", area: "Mohakhali", phone: "+8801712100102", hours: "10am–10pm", delivery: true, chain: "MedEasy" },
  { name: "Arogga (online)", city: "Dhaka", area: "Nationwide delivery", phone: "+8801766666661", hours: "9am–11pm", delivery: true, chain: "Arogga", tags: ["Home delivery"] },
  { name: "Pickaboo Pharma", city: "Dhaka", area: "Online", phone: "+8809610016677", hours: "9am–11pm", delivery: true, chain: "Pickaboo" },

  // Other divisions
  { name: "Chittagong Lazz GEC", city: "Chattogram", area: "GEC", phone: "+8801712100200", hours: "24×7", delivery: true, chain: "Lazz Pharma", tags: ["24×7"] },
  { name: "Sylhet Medi Care", city: "Sylhet", area: "Zindabazar", phone: "+8801712100300", hours: "8am–12am", delivery: true },
  { name: "Khulna Pharma House", city: "Khulna", area: "Shibbari", phone: "+8801712100400", hours: "8am–11pm", delivery: true },
  { name: "Rajshahi Lifeline Pharmacy", city: "Rajshahi", area: "Saheb Bazar", phone: "+8801712100500", hours: "8am–11pm", delivery: true },
  { name: "Barisal Care Pharmacy", city: "Barisal", area: "Sadar Road", phone: "+8801712100600", hours: "8am–11pm", delivery: true },
  { name: "Mymensingh MediPlus", city: "Mymensingh", area: "Town Hall", phone: "+8801712100700", hours: "8am–11pm", delivery: true },
];

function PharmaciesPage() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("All");
  const [only24, setOnly24] = useState(false);
  const [onlyDelivery, setOnlyDelivery] = useState(false);
  const cities = useMemo(() => ["All", ...Array.from(new Set(PHARMACIES.map(p => p.city)))], []);

  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    let out = PHARMACIES.filter(p =>
      (city === "All" || p.city === city) &&
      (!only24 || /24/.test(p.hours)) &&
      (!onlyDelivery || p.delivery) &&
      (!qq || [p.name, p.area, p.city, p.chain, (p.tags||[]).join(" ")].join(" ").toLowerCase().includes(qq))
    );
    // Prioritize Dimla / Nilphamari when searching those terms
    if (/dimla|nilphamari|saidpur/i.test(qq)) {
      out = out.sort((a, b) => Number(/dimla|nilphamari|saidpur/i.test(b.city)) - Number(/dimla|nilphamari|saidpur/i.test(a.city)));
    }
    return out;
  }, [q, city, only24, onlyDelivery]);

  return (
    <div className="space-y-5 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold gradient-text">Pharmacies in Bangladesh</h1>
        <p className="text-sm text-muted-foreground mt-1">Find pharmacies with home delivery — Dimla, Nilphamari, and all major BD cities.</p>
      </header>

      <div className="grid sm:grid-cols-4 gap-2">
        <div className="sm:col-span-2 flex items-center gap-2 glass rounded-xl px-3">
          <Search className="size-4 text-muted-foreground"/>
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search pharmacy, area, chain…" className="flex-1 bg-transparent py-2 text-sm outline-none"/>
        </div>
        <select value={city} onChange={(e)=>setCity(e.target.value)} className="glass rounded-xl px-3 py-2 text-sm">
          {cities.map(c => <option key={c} value={c} className="bg-background">{c}</option>)}
        </select>
        <div className="flex items-center gap-2 text-xs">
          <label className="flex items-center gap-1"><input type="checkbox" checked={only24} onChange={(e)=>setOnly24(e.target.checked)}/> 24×7</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={onlyDelivery} onChange={(e)=>setOnlyDelivery(e.target.checked)}/> Delivery</label>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((p) => (
          <GlassCard key={p.name} className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold leading-tight">{p.name}</div>
                {p.chain && <div className="text-[10px] text-primary">{p.chain}</div>}
              </div>
              {p.delivery && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center gap-1"><Truck className="size-3"/>Delivery</span>}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3"/>{p.area}, {p.city}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="size-3"/>{p.hours}</div>
            {(p.tags?.length ?? 0) > 0 && (
              <div className="flex flex-wrap gap-1">
                {p.tags!.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-accent/20">{t}</span>)}
              </div>
            )}
            <div className="flex gap-1 mt-1">
              <a href={`tel:${p.phone}`} className="square-btn gradient-bg text-black gap-1 text-xs flex-1"><Phone className="size-3"/>Call</a>
              <a href={`https://wa.me/${p.phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer" className="square-btn glass gap-1 text-xs flex-1 bg-emerald-500/20">WhatsApp</a>
            </div>
          </GlassCard>
        ))}
        {list.length === 0 && <div className="col-span-full text-center text-sm text-muted-foreground py-10">No pharmacies match.</div>}
      </div>
    </div>
  );
}