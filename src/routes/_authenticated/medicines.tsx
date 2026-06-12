import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Pill, Search, AlertTriangle, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/medicines")({
  head: () => ({ meta: [{ title: "Medicines — Health Tracer" }] }),
  component: MedicinesPage,
});

type Med = {
  brand: string;
  generic: string;
  strength: string;
  form: string;
  company: string;
  category: string;
  legalPrice: number; // BDT MRP / unit
  marketPrice: number; // typical pharmacy ask
  prescription: boolean;
  uses: string;
  warning?: string;
};

// Curated common Bangladesh medicines. Prices are indicative MRP (legal) vs
// typical pharmacy retail. Use as guidance, not a quote.
const MEDS: Med[] = [
  { brand: "Napa", generic: "Paracetamol", strength: "500 mg", form: "Tablet", company: "Beximco", category: "Pain / Fever", legalPrice: 1.20, marketPrice: 1.50, prescription: false, uses: "Fever, headache, body ache." },
  { brand: "Ace", generic: "Paracetamol", strength: "500 mg", form: "Tablet", company: "Square", category: "Pain / Fever", legalPrice: 1.20, marketPrice: 1.50, prescription: false, uses: "Fever, mild pain." },
  { brand: "Tufnil", generic: "Tolfenamic acid", strength: "200 mg", form: "Tablet", company: "Eskayef", category: "Migraine", legalPrice: 12.0, marketPrice: 14.0, prescription: true, uses: "Migraine attack." },
  { brand: "Seclo", generic: "Omeprazole", strength: "20 mg", form: "Capsule", company: "Square", category: "Gastric", legalPrice: 7.00, marketPrice: 8.00, prescription: false, uses: "Acidity, gastritis, GERD." },
  { brand: "Maxpro", generic: "Esomeprazole", strength: "20 mg", form: "Capsule", company: "Renata", category: "Gastric", legalPrice: 8.00, marketPrice: 9.00, prescription: false, uses: "Reflux, ulcer." },
  { brand: "Rupa", generic: "Rabeprazole", strength: "20 mg", form: "Tablet", company: "Incepta", category: "Gastric", legalPrice: 8.00, marketPrice: 10.0, prescription: false, uses: "Ulcer, GERD." },
  { brand: "Fexo", generic: "Fexofenadine", strength: "120 mg", form: "Tablet", company: "Square", category: "Allergy", legalPrice: 9.00, marketPrice: 10.0, prescription: false, uses: "Allergy, runny nose, hives." },
  { brand: "Alatrol", generic: "Cetirizine", strength: "10 mg", form: "Tablet", company: "Square", category: "Allergy", legalPrice: 2.50, marketPrice: 3.00, prescription: false, uses: "Allergy, itching." },
  { brand: "Monas", generic: "Montelukast", strength: "10 mg", form: "Tablet", company: "Acme", category: "Asthma", legalPrice: 18.0, marketPrice: 20.0, prescription: true, uses: "Asthma, allergic rhinitis." },
  { brand: "Sergel", generic: "Esomeprazole", strength: "20 mg", form: "Capsule", company: "Healthcare", category: "Gastric", legalPrice: 7.00, marketPrice: 9.00, prescription: false, uses: "Acidity, ulcer." },
  { brand: "Azin", generic: "Azithromycin", strength: "500 mg", form: "Tablet", company: "Square", category: "Antibiotic", legalPrice: 38.0, marketPrice: 45.0, prescription: true, uses: "Bacterial infections (chest, throat).", warning: "Doctor prescription required." },
  { brand: "Cef-3", generic: "Cefixime", strength: "200 mg", form: "Capsule", company: "Square", category: "Antibiotic", legalPrice: 30.0, marketPrice: 35.0, prescription: true, uses: "UTI, throat infection.", warning: "Complete the full course." },
  { brand: "Amodis", generic: "Metronidazole", strength: "400 mg", form: "Tablet", company: "Square", category: "Antibiotic", legalPrice: 2.50, marketPrice: 3.00, prescription: true, uses: "Loose motion, anaerobic infection." },
  { brand: "Filmet", generic: "Metronidazole", strength: "400 mg", form: "Tablet", company: "Beximco", category: "Antibiotic", legalPrice: 2.50, marketPrice: 3.00, prescription: true, uses: "Diarrhoea, parasitic infection." },
  { brand: "Flagyl", generic: "Metronidazole", strength: "400 mg", form: "Tablet", company: "Sanofi", category: "Antibiotic", legalPrice: 3.50, marketPrice: 5.00, prescription: true, uses: "Bacterial diarrhoea." },
  { brand: "Metryl", generic: "Metronidazole", strength: "400 mg", form: "Tablet", company: "Opsonin", category: "Antibiotic", legalPrice: 2.40, marketPrice: 3.00, prescription: true, uses: "Bacterial diarrhoea." },
  { brand: "Histacin", generic: "Chlorpheniramine", strength: "4 mg", form: "Tablet", company: "Opsonin", category: "Allergy", legalPrice: 0.50, marketPrice: 1.00, prescription: false, uses: "Cold, allergy." },
  { brand: "Tussin", generic: "Dextromethorphan", strength: "10 mg/5ml", form: "Syrup 100ml", company: "Drug Intl.", category: "Cough", legalPrice: 60.0, marketPrice: 70.0, prescription: false, uses: "Dry cough." },
  { brand: "Adovas", generic: "Herbal expectorant", strength: "—", form: "Syrup 100ml", company: "Square", category: "Cough", legalPrice: 80.0, marketPrice: 90.0, prescription: false, uses: "Cough with mucus." },
  { brand: "Salbutamol", generic: "Salbutamol", strength: "100 mcg", form: "Inhaler 200d", company: "Beximco", category: "Asthma", legalPrice: 180.0, marketPrice: 220.0, prescription: true, uses: "Asthma, breathlessness." },
  { brand: "Metfo", generic: "Metformin", strength: "500 mg", form: "Tablet", company: "Square", category: "Diabetes", legalPrice: 2.50, marketPrice: 3.00, prescription: true, uses: "Type-2 diabetes." },
  { brand: "Comet", generic: "Metformin", strength: "500 mg", form: "Tablet", company: "Eskayef", category: "Diabetes", legalPrice: 2.50, marketPrice: 3.00, prescription: true, uses: "Type-2 diabetes." },
  { brand: "Diabeta", generic: "Glibenclamide", strength: "5 mg", form: "Tablet", company: "Square", category: "Diabetes", legalPrice: 1.20, marketPrice: 2.00, prescription: true, uses: "Type-2 diabetes." },
  { brand: "Bisocor", generic: "Bisoprolol", strength: "5 mg", form: "Tablet", company: "Renata", category: "Heart / BP", legalPrice: 7.00, marketPrice: 8.00, prescription: true, uses: "High blood pressure." },
  { brand: "Amdocal", generic: "Amlodipine", strength: "5 mg", form: "Tablet", company: "Square", category: "Heart / BP", legalPrice: 3.00, marketPrice: 4.00, prescription: true, uses: "High blood pressure." },
  { brand: "Atova", generic: "Atorvastatin", strength: "10 mg", form: "Tablet", company: "Square", category: "Cholesterol", legalPrice: 8.00, marketPrice: 10.0, prescription: true, uses: "High cholesterol." },
  { brand: "Provair", generic: "Salmeterol + Fluticasone", strength: "25/125 mcg", form: "Inhaler", company: "Incepta", category: "Asthma", legalPrice: 650.0, marketPrice: 720.0, prescription: true, uses: "COPD, persistent asthma." },
  { brand: "Disopan", generic: "Diclofenac", strength: "50 mg", form: "Tablet", company: "Opsonin", category: "Pain", legalPrice: 2.50, marketPrice: 3.00, prescription: true, uses: "Joint pain, inflammation." },
  { brand: "Tory", generic: "Etoricoxib", strength: "60 mg", form: "Tablet", company: "Beximco", category: "Pain", legalPrice: 15.0, marketPrice: 18.0, prescription: true, uses: "Arthritis, severe pain." },
  { brand: "Pantonix", generic: "Pantoprazole", strength: "20 mg", form: "Tablet", company: "Beximco", category: "Gastric", legalPrice: 7.00, marketPrice: 8.00, prescription: false, uses: "Acidity, ulcer." },
  { brand: "Algin", generic: "Mefenamic acid", strength: "500 mg", form: "Tablet", company: "Square", category: "Pain", legalPrice: 3.50, marketPrice: 4.50, prescription: false, uses: "Menstrual pain, mild pain." },
  { brand: "ORSaline-N", generic: "ORS", strength: "—", form: "Sachet 20.5g", company: "SMC", category: "Hydration", legalPrice: 6.00, marketPrice: 7.00, prescription: false, uses: "Dehydration, diarrhoea." },
  { brand: "Zinc-20", generic: "Zinc sulfate", strength: "20 mg", form: "Syrup 100ml", company: "Square", category: "Pediatrics", legalPrice: 55.0, marketPrice: 65.0, prescription: false, uses: "Children with diarrhoea." },
  { brand: "Imotil", generic: "Loperamide", strength: "2 mg", form: "Capsule", company: "Square", category: "Diarrhoea", legalPrice: 2.50, marketPrice: 3.00, prescription: false, uses: "Loose motion (adult)." },
  { brand: "Tinix", generic: "Tinidazole", strength: "500 mg", form: "Tablet", company: "Square", category: "Antibiotic", legalPrice: 6.00, marketPrice: 8.00, prescription: true, uses: "Amoebic infection." },
  { brand: "Calbo-D", generic: "Calcium + Vit D3", strength: "500 mg + 200 IU", form: "Tablet", company: "Square", category: "Supplement", legalPrice: 5.00, marketPrice: 6.00, prescription: false, uses: "Bone health." },
  { brand: "Neuro-B", generic: "Vit B1+B6+B12", strength: "—", form: "Tablet", company: "Square", category: "Supplement", legalPrice: 4.00, marketPrice: 5.00, prescription: false, uses: "Nerve health." },
  { brand: "Vasotin", generic: "Losartan", strength: "50 mg", form: "Tablet", company: "Square", category: "Heart / BP", legalPrice: 7.00, marketPrice: 8.00, prescription: true, uses: "High blood pressure." },
  { brand: "Coversyl", generic: "Perindopril", strength: "4 mg", form: "Tablet", company: "Servier", category: "Heart / BP", legalPrice: 18.0, marketPrice: 22.0, prescription: true, uses: "Hypertension, heart failure." },
  { brand: "Insulin (Humalin N)", generic: "Insulin Isophane", strength: "100 IU/ml", form: "Vial 10ml", company: "Eli Lilly", category: "Diabetes", legalPrice: 480.0, marketPrice: 560.0, prescription: true, uses: "Insulin therapy.", warning: "Keep refrigerated." },
];

const CATS = ["All", ...Array.from(new Set(MEDS.map(m => m.category)))];

function MedicinesPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return MEDS.filter(m =>
      (cat === "All" || m.category === cat) &&
      (!qq || [m.brand, m.generic, m.company, m.category, m.uses].join(" ").toLowerCase().includes(qq))
    );
  }, [q, cat]);

  return (
    <div className="space-y-5 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><Pill className="size-7 text-primary"/> <span className="gradient-text">Medicines</span></h1>
        <p className="text-sm text-muted-foreground mt-1">Common Bangladesh medicines with legal MRP vs typical pharmacy price. Indicative — confirm with your pharmacist.</p>
      </header>

      <GlassCard className="p-4 bg-accent/10 border-accent/40 flex items-center gap-3 text-sm">
        <ShieldCheck className="size-5 text-primary shrink-0"/>
        <div>Always check the printed <b>MRP</b> on the strip. If a pharmacy charges far above MRP, you can report it to the <b>DGDA</b> consumer line.</div>
      </GlassCard>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 glass rounded-xl px-3">
          <Search className="size-4 text-muted-foreground"/>
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search by brand, generic, company, use…" className="flex-1 bg-transparent py-2 text-sm outline-none"/>
        </div>
        <select value={cat} onChange={(e)=>setCat(e.target.value)} className="glass rounded-xl px-3 py-2 text-sm">
          {CATS.map(c => <option key={c} value={c} className="bg-background">{c}</option>)}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((m) => {
          const over = m.marketPrice > m.legalPrice;
          const diffPct = ((m.marketPrice - m.legalPrice) / m.legalPrice) * 100;
          return (
            <GlassCard key={m.brand + m.strength} className="p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold leading-tight">{m.brand} <span className="text-xs text-muted-foreground">· {m.strength}</span></div>
                  <div className="text-xs text-muted-foreground">{m.generic} · {m.form}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{m.company}</div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${m.prescription ? "bg-destructive/20 text-destructive" : "bg-primary/15 text-primary"}`}>
                  {m.prescription ? "Rx" : "OTC"}
                </span>
              </div>
              <span className="text-[10px] w-fit px-2 py-0.5 rounded-full bg-accent/20 text-accent-foreground">{m.category}</span>
              <p className="text-xs text-muted-foreground">{m.uses}</p>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div className="rounded-lg bg-primary/10 p-2">
                  <div className="text-[10px] uppercase text-muted-foreground">Legal MRP</div>
                  <div className="font-mono font-semibold text-primary">৳{m.legalPrice.toFixed(2)}</div>
                </div>
                <div className={`rounded-lg p-2 ${over ? "bg-destructive/10" : "bg-white/5"}`}>
                  <div className="text-[10px] uppercase text-muted-foreground">Pharmacy</div>
                  <div className={`font-mono font-semibold ${over ? "text-destructive" : ""}`}>৳{m.marketPrice.toFixed(2)}</div>
                </div>
              </div>
              {over && diffPct >= 15 && (
                <div className="text-[11px] text-destructive flex items-center gap-1"><AlertTriangle className="size-3"/>~{diffPct.toFixed(0)}% above MRP</div>
              )}
              {m.warning && <div className="text-[11px] text-amber-400/90 flex items-center gap-1"><AlertTriangle className="size-3"/>{m.warning}</div>}
            </GlassCard>
          );
        })}
        {list.length === 0 && <div className="text-sm text-muted-foreground col-span-full text-center py-8">No medicines match your search.</div>}
      </div>
    </div>
  );
}