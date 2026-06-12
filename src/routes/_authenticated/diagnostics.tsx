import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { TestTube, Phone, MapPin, Calendar, Search, MessageCircle, CheckCircle2, Truck, ClipboardList } from "lucide-react";

export const Route = createFileRoute("/_authenticated/diagnostics")({
  head: () => ({ meta: [{ title: "Diagnostic Centers — Health Tracer" }] }),
  component: DiagnosticsPage,
});

type Center = {
  name: string; city: string; phone: string; whatsapp?: string;
  rating: number; quality: "A+" | "A" | "B"; home: boolean;
  tests: { name: string; price: number }[];
};

const CENTERS: Center[] = [
  { name: "Popular Diagnostic Centre", city: "Dhaka · Dhanmondi", phone: "+8809613787801", whatsapp: "+8801711560923", rating: 4.6, quality: "A+", home: true,
    tests: [{name:"CBC",price:400},{name:"Blood Sugar (FBS)",price:150},{name:"Lipid Profile",price:1200},{name:"Thyroid (TSH)",price:700},{name:"COVID RT-PCR",price:2500},{name:"X-Ray Chest",price:500}] },
  { name: "Lab Aid Diagnostic", city: "Dhaka · Dhanmondi", phone: "+8801766662222", rating: 4.5, quality: "A+", home: true,
    tests: [{name:"CBC",price:450},{name:"Creatinine",price:300},{name:"HbA1c",price:900},{name:"Ultrasonogram",price:1500},{name:"ECG",price:400}] },
  { name: "Praava Health", city: "Dhaka · Banani", phone: "+8801709648351", whatsapp: "+8801709648351", rating: 4.7, quality: "A+", home: true,
    tests: [{name:"CBC",price:500},{name:"Vitamin D",price:2200},{name:"MRI Brain",price:8500},{name:"COVID Antigen",price:1000}] },
  { name: "Square Diagnostic", city: "Dhaka · Panthapath", phone: "+8801713141447", rating: 4.5, quality: "A", home: true,
    tests: [{name:"CT Scan",price:5000},{name:"CBC",price:450},{name:"LFT",price:1100}] },
  { name: "Ibn Sina Diagnostic", city: "Dhaka · Dhanmondi", phone: "+88029128181", rating: 4.3, quality: "A", home: false,
    tests: [{name:"X-Ray",price:500},{name:"CBC",price:400},{name:"Ultrasound",price:1300}] },
  { name: "Medinova Medical Services", city: "Dhaka · Malibagh", phone: "+88029352301", rating: 4.2, quality: "A", home: true,
    tests: [{name:"CBC",price:400},{name:"Urine R/E",price:200},{name:"Dengue NS1",price:600}] },
  { name: "Rangpur Diagnostic Complex", city: "Rangpur", phone: "+880521855120", rating: 4.1, quality: "A", home: true,
    tests: [{name:"CBC",price:350},{name:"Blood Sugar",price:120},{name:"Ultrasonogram",price:1100}] },
  { name: "Nilphamari Modern Diagnostic", city: "Nilphamari · Sadar", phone: "+880551661500", whatsapp: "+8801605203987", rating: 4.0, quality: "A", home: true,
    tests: [{name:"CBC",price:300},{name:"Blood Sugar",price:100},{name:"Dengue NS1",price:550},{name:"X-Ray",price:450}] },
  { name: "Dimla Care Diagnostic", city: "Nilphamari · Dimla", phone: "+88055622050", whatsapp: "+8801605203987", rating: 3.9, quality: "A", home: true,
    tests: [{name:"CBC",price:280},{name:"Blood Sugar",price:100},{name:"Urine R/E",price:150},{name:"Pregnancy Test",price:200},{name:"ECG",price:350}] },
];

const STEPS = [
  { icon: ClipboardList, label: "Booked", desc: "Order received" },
  { icon: Truck, label: "Sample pickup", desc: "Technician on the way" },
  { icon: TestTube, label: "Lab processing", desc: "Tests in progress" },
  { icon: CheckCircle2, label: "Report delivered", desc: "PDF + WhatsApp" },
];

function DiagnosticsPage() {
  const [q, setQ] = useState("");
  const [booking, setBooking] = useState<{ center: Center; test: string } | null>(null);
  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return CENTERS.filter(c => !qq || c.name.toLowerCase().includes(qq) || c.city.toLowerCase().includes(qq) || c.tests.some(t=>t.name.toLowerCase().includes(qq)));
  }, [q]);

  return (
    <div className="space-y-5 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><TestTube className="size-7 text-primary"/> <span className="gradient-text">Diagnostic Centers</span></h1>
        <p className="text-sm text-muted-foreground mt-1">Book home sample collection. Track report status. 24/7 support: <a href="tel:+8801605203987" className="text-primary underline">01605-203987</a></p>
      </header>

      <div className="grid sm:grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <GlassCard key={s.label} className="p-3 flex items-center gap-2">
            <div className="size-9 rounded-lg gradient-bg text-black flex items-center justify-center font-bold">{i+1}</div>
            <div>
              <div className="text-sm font-semibold flex items-center gap-1"><s.icon className="size-3.5"/>{s.label}</div>
              <div className="text-[11px] text-muted-foreground">{s.desc}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="flex items-center gap-2 glass rounded-xl px-3">
        <Search className="size-4 text-muted-foreground"/>
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search center, city, test (CBC, X-Ray…)" className="flex-1 bg-transparent py-2 text-sm outline-none"/>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map(c => (
          <GlassCard key={c.name} className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold leading-tight">{c.name}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3"/>{c.city}</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs px-2 py-0.5 rounded bg-accent/20">★ {c.rating}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-primary/15 text-primary">Quality {c.quality}</span>
              </div>
            </div>
            {c.home && <span className="text-[11px] text-emerald-400 flex items-center gap-1"><Truck className="size-3"/> Free home sample collection</span>}
            <div className="space-y-1 mt-1">
              {c.tests.slice(0,5).map(t => (
                <button key={t.name} onClick={()=>setBooking({center:c,test:t.name})} className="w-full flex items-center justify-between text-xs px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10">
                  <span>{t.name}</span><span className="text-primary font-mono">৳{t.price}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-1">
              <a href={`tel:${c.phone}`} className="square-btn gradient-bg text-black flex-1 gap-1"><Phone className="size-4"/>Call</a>
              {c.whatsapp && <a href={`https://wa.me/${c.whatsapp.replace(/\D/g,"")}`} target="_blank" rel="noreferrer" className="square-btn glass flex-1 gap-1"><MessageCircle className="size-4"/>WhatsApp</a>}
            </div>
          </GlassCard>
        ))}
      </div>

      {booking && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={()=>setBooking(null)}>
          <GlassCard className="max-w-md w-full p-5" onClick={(e:any)=>e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-2"><Calendar className="size-5 text-primary"/><h2 className="font-bold">Book test</h2></div>
            <div className="text-sm mb-3"><b>{booking.test}</b> at {booking.center.name}</div>
            <form onSubmit={(e)=>{e.preventDefault(); alert("Booking placed! Our agent will call you within 15 min."); setBooking(null);}} className="space-y-2">
              <input required placeholder="Patient name" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <input required placeholder="Phone number" type="tel" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <input required placeholder="Address for sample pickup" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <input required type="datetime-local" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={()=>setBooking(null)} className="square-btn glass flex-1">Cancel</button>
                <button type="submit" className="square-btn gradient-bg text-black flex-1">Confirm booking</button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}