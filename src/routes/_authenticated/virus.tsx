import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Bug as Virus, Phone, MessageCircle, Search, ShieldAlert, Activity, Pill, Hospital } from "lucide-react";

export const Route = createFileRoute("/_authenticated/virus")({
  head: () => ({ meta: [{ title: "Virus Tracker — Health Tracer" }] }),
  component: VirusPage,
});

type V = {
  name: string; origin: string; protein: string; status: "Active" | "Past" | "Endemic";
  killRate: string; survivalRate: string; symptoms: string[];
  detection: string; treatment: string; medicines: { name: string; price: string }[];
  bdActive?: boolean; hospitals: string[]; prevention: string[];
};

const VIRUSES: V[] = [
  { name: "Dengue (DENV-2)", origin: "Aedes mosquito · Bangladesh outbreak ongoing", protein: "Envelope (E) glycoprotein",
    status: "Active", killRate: "~0.5–1%", survivalRate: "~99%", bdActive: true,
    symptoms: ["High fever (40°C)","Severe headache","Joint & muscle pain","Rash","Bleeding gums","Low platelets"],
    detection: "NS1 antigen (day 1–5), IgM/IgG (after day 5), CBC for platelets",
    treatment: "Hydration (ORS, IV fluids), paracetamol ONLY (no NSAIDs), platelet monitoring",
    medicines: [{name:"Napa 500mg",price:"৳1.20/tab"},{name:"ORS (SMC)",price:"৳5/pack"},{name:"Platelet transfusion",price:"hospital"}],
    hospitals: ["DMCH Dengue Cell","Mugda Medical College","Square","Evercare","Dimla UHC"],
    prevention: ["Empty stagnant water","Mosquito nets","Repellent","Long sleeves at dusk"] },
  { name: "Nipah Virus", origin: "Fruit bats · Date palm sap (BD winter)", protein: "Glycoprotein G & Fusion F",
    status: "Active", killRate: "~70%", survivalRate: "~30%", bdActive: true,
    symptoms: ["Fever","Encephalitis","Seizures","Respiratory distress","Coma"],
    detection: "RT-PCR from CSF/throat, ELISA IgM",
    treatment: "Supportive ICU care, Ribavirin (experimental)",
    medicines: [{name:"Ribavirin",price:"৳400/cap"},{name:"Mannitol IV",price:"hospital"}],
    hospitals: ["IEDCR Dhaka","BSMMU","ICDDR,B"],
    prevention: ["Avoid raw date palm sap","Avoid sick animals","PPE for caregivers"] },
  { name: "COVID-19 (SARS-CoV-2 JN.1)", origin: "China 2019 · Global", protein: "Spike (S) protein",
    status: "Endemic", killRate: "~0.1–1%", survivalRate: "~99%",
    symptoms: ["Fever","Cough","Loss of smell","Fatigue","Shortness of breath"],
    detection: "RT-PCR, rapid antigen",
    treatment: "Paxlovid for high-risk, oxygen, dexamethasone if hypoxic",
    medicines: [{name:"Paxlovid",price:"৳free at govt"},{name:"Dexamethasone",price:"৳3/tab"},{name:"Napa",price:"৳1.20"}],
    hospitals: ["Kurmitola General","DNCC Covid Hospital","Mugda"],
    prevention: ["Vaccination","Mask in crowds","Hand hygiene","Ventilation"] },
  { name: "Chikungunya", origin: "Aedes mosquito", protein: "E1/E2 envelope",
    status: "Active", killRate: "<0.1%", survivalRate: "~99.9%", bdActive: true,
    symptoms: ["Sudden fever","Severe joint pain (weeks)","Rash"],
    detection: "RT-PCR (acute), IgM ELISA",
    treatment: "Paracetamol, hydration, physiotherapy",
    medicines: [{name:"Napa",price:"৳1.20"},{name:"Tufnil",price:"৳8"}],
    hospitals: ["DMCH","Any general hospital"],
    prevention: ["Same as dengue — mosquito control"] },
  { name: "Influenza H1N1 / H3N2", origin: "Seasonal · global", protein: "Hemagglutinin (HA), Neuraminidase (NA)",
    status: "Endemic", killRate: "~0.1%", survivalRate: "~99.9%",
    symptoms: ["Fever","Body ache","Sore throat","Cough"],
    detection: "Rapid flu test, RT-PCR",
    treatment: "Oseltamivir within 48h, rest, fluids",
    medicines: [{name:"Oseltamivir 75mg",price:"৳60/cap"},{name:"Napa",price:"৳1.20"}],
    hospitals: ["IEDCR","Any general hospital"],
    prevention: ["Annual flu shot","Mask","Hand wash"] },
  { name: "Mpox (Monkeypox)", origin: "Africa · global cases", protein: "Orthopoxvirus surface",
    status: "Active", killRate: "~1–3%", survivalRate: "~97%",
    symptoms: ["Rash with pus","Fever","Lymph node swelling"],
    detection: "PCR of lesion swab",
    treatment: "Tecovirimat, supportive",
    medicines: [{name:"Tecovirimat",price:"hospital only"}],
    hospitals: ["Kurmitola","BITID Chattogram"],
    prevention: ["Avoid skin contact with cases","JYNNEOS vaccine"] },
  { name: "Ebola (past)", origin: "Africa", protein: "Glycoprotein GP",
    status: "Past", killRate: "~50%", survivalRate: "~50%",
    symptoms: ["Fever","Bleeding","Vomiting","Diarrhoea"],
    detection: "RT-PCR",
    treatment: "Inmazeb, Ebanga monoclonal antibodies",
    medicines: [{name:"Inmazeb",price:"hospital only"}],
    hospitals: ["Designated isolation centres"],
    prevention: ["PPE","Ervebo vaccine"] },
];

function VirusPage() {
  const [q, setQ] = useState("");
  const list = VIRUSES.filter(v => !q || v.name.toLowerCase().includes(q.toLowerCase()) || v.symptoms.some(s=>s.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="space-y-5 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><Virus className="size-7 text-primary"/> <span className="gradient-text">Virus & Outbreak Tracker</span></h1>
        <p className="text-sm text-muted-foreground mt-1">Live monitoring of viruses active in Bangladesh & globally. Symptoms, treatment, dedicated hospitals, helpline.</p>
      </header>

      <GlassCard className="p-4 bg-destructive/10 border-destructive/40 flex items-center gap-3">
        <ShieldAlert className="size-5 text-destructive"/>
        <div className="text-sm flex-1"><b>Active in BD now:</b> Dengue, Nipah (winter), Chikungunya. IEDCR hotline: <b>10655</b></div>
        <a href="tel:10655" className="square-btn gradient-bg text-black w-auto px-3"><Phone className="size-4"/>Call</a>
      </GlassCard>

      <div className="flex items-center gap-2 glass rounded-xl px-3">
        <Search className="size-4 text-muted-foreground"/>
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search virus or symptom (fever, rash, cough…)" className="flex-1 bg-transparent py-2 text-sm outline-none"/>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {list.map(v => (
          <GlassCard key={v.name} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold flex items-center gap-1">{v.name} {v.bdActive && <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/20 text-destructive">BD ACTIVE</span>}</h3>
                <div className="text-xs text-muted-foreground">{v.origin}</div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded ${v.status==="Active"?"bg-destructive/20 text-destructive":v.status==="Endemic"?"bg-amber-500/20 text-amber-400":"bg-white/10"}`}>{v.status}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded bg-white/5 p-2"><div className="text-muted-foreground">Protein</div><div className="font-semibold">{v.protein}</div></div>
              <div className="rounded bg-white/5 p-2"><div className="text-muted-foreground">Kill rate</div><div className="font-semibold text-destructive">{v.killRate}</div></div>
              <div className="rounded bg-white/5 p-2"><div className="text-muted-foreground">Survival</div><div className="font-semibold text-emerald-400">{v.survivalRate}</div></div>
            </div>
            <details>
              <summary className="cursor-pointer text-xs font-semibold text-primary">Symptoms · detection · treatment</summary>
              <div className="mt-2 space-y-2 text-xs">
                <div><b className="text-foreground">Symptoms:</b> {v.symptoms.join(", ")}</div>
                <div><b className="text-foreground"><Activity className="size-3 inline"/> Detection:</b> {v.detection}</div>
                <div><b className="text-foreground">Treatment:</b> {v.treatment}</div>
                <div><b className="text-foreground"><Pill className="size-3 inline"/> Medicines:</b>
                  <ul className="ml-4 list-disc">{v.medicines.map(m=><li key={m.name}>{m.name} — <span className="text-primary">{m.price}</span></li>)}</ul>
                </div>
                <div><b className="text-foreground"><Hospital className="size-3 inline"/> Hospitals:</b> {v.hospitals.join(", ")}</div>
                <div><b className="text-foreground">Prevention:</b> {v.prevention.join(" · ")}</div>
              </div>
            </details>
            <div className="flex gap-2 pt-1">
              <a href="tel:10655" className="square-btn gradient-bg text-black flex-1 gap-1"><Phone className="size-4"/>IEDCR</a>
              <a href="https://wa.me/8801605203987" target="_blank" rel="noreferrer" className="square-btn glass flex-1 gap-1"><MessageCircle className="size-4"/>Helpline</a>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}