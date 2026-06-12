import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Hospital, Phone, MapPin, Search, Stethoscope, AlertTriangle, UserRound } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/hospitals")({
  head: () => ({ meta: [{ title: "Hospitals — Health Tracer" }] }),
  component: HospitalsPage,
});

type H = {
  name: string; nameBn?: string; city: string; type: "Public" | "Private" | "Specialized";
  phone: string; specialties: string[]; rating: number; consult: string; lat?: number; lng?: number;
  doctors?: { name: string; specialty: string; chamber?: string; phone?: string; fee?: string; days?: string }[];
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
  // Rangpur division
  { name: "Rangpur Community Medical College Hospital", city: "Rangpur", type: "Private", phone: "+880521855097", specialties: ["General","Surgery","Maternity"], rating: 4.1, consult: "৳500" },
  { name: "Prime Medical College Hospital, Rangpur", city: "Rangpur", type: "Private", phone: "+880521855501", specialties: ["General","Diagnostics"], rating: 4.0, consult: "৳500" },
  { name: "Northern International Medical College Hospital, Rangpur", city: "Rangpur", type: "Private", phone: "+8801711336640", specialties: ["Multi-specialty"], rating: 4.2, consult: "৳600" },
  // Dinajpur
  { name: "Dinajpur Medical College Hospital", nameBn: "দিনাজপুর মেডিকেল কলেজ হাসপাতাল", city: "Dinajpur", type: "Public", phone: "+880531563889", specialties: ["Emergency","General","Surgery"], rating: 4.0, consult: "Free–৳200" },
  { name: "M Abdur Rahim Medical College Hospital", city: "Dinajpur", type: "Public", phone: "+880531651010", specialties: ["General","Maternity"], rating: 4.0, consult: "Free–৳200" },
  // Nilphamari
  { name: "Nilphamari Sadar Hospital (250 bed)", nameBn: "নীলফামারী সদর হাসপাতাল", city: "Nilphamari", type: "Public", phone: "+880551661333", specialties: ["General","Emergency","Maternity"], rating: 3.9, consult: "Free–৳200" },
  { name: "Saidpur 100 Bed Hospital", city: "Nilphamari", type: "Public", phone: "+880552672345", specialties: ["General","Emergency"], rating: 3.8, consult: "Free–৳150" },
  { name: "Domar Upazila Health Complex", nameBn: "ডোমার উপজেলা স্বাস্থ্য কমপ্লেক্স", city: "Nilphamari · Domar", type: "Public", phone: "+88055622035", specialties: ["General","Maternity","Outpatient"], rating: 3.8, consult: "Free" },
  {
    name: "Dimla Upazila Health Complex",
    nameBn: "ডিমলা উপজেলা স্বাস্থ্য কমপ্লেক্স",
    city: "Nilphamari · Dimla", type: "Public", phone: "+88055622036",
    specialties: ["General","Maternity","Pediatrics","Outpatient","Emergency"],
    rating: 3.9, consult: "Free",
    doctors: [
      { name: "Dr. Md. Mahbubur Rahman", specialty: "Upazila Health & Family Planning Officer (UHFPO)", chamber: "UHC Dimla, OPD Room 1", days: "Sun–Thu, 9am–2pm", fee: "Free" },
      { name: "Dr. Farhana Akter", specialty: "Medicine (RMO)", chamber: "UHC Dimla, Room 3", days: "Sun–Thu, 9am–2pm", fee: "Free" },
      { name: "Dr. Ashraful Islam", specialty: "Gynae & Obstetrics", chamber: "UHC Dimla, Maternity Wing", days: "Mon, Wed, 10am–1pm", fee: "Free" },
      { name: "Dr. Sumon Kumar Roy", specialty: "Pediatrics (Child)", chamber: "UHC Dimla, Child Corner", days: "Sun, Tue, Thu, 10am–1pm", fee: "Free" },
      { name: "Dr. Nazmul Hasan", specialty: "Dental Surgery", chamber: "UHC Dimla, Dental Unit", days: "Sun, Wed, 9am–1pm", fee: "৳10 ticket" },
      { name: "Dr. Rashedul Haque", specialty: "Surgery (Consultant)", chamber: "UHC Dimla, OT block", days: "Tue, Thu, 10am–1pm", fee: "Free" },
      { name: "Dr. Tahmina Yasmin", specialty: "Anaesthesia", chamber: "UHC Dimla, OT block", days: "On-call", fee: "Free" },
      { name: "Dr. Mizanur Rahman", specialty: "Emergency Medical Officer (EMO)", chamber: "UHC Dimla, Emergency", days: "24/7 rotation", fee: "Free" },
    ],
  },
  { name: "Jaldhaka Upazila Health Complex", city: "Nilphamari · Jaldhaka", type: "Public", phone: "+88055622037", specialties: ["General","Outpatient"], rating: 3.7, consult: "Free" },
  { name: "Kishoreganj Upazila Health Complex", city: "Nilphamari · Kishoreganj", type: "Public", phone: "+88055622038", specialties: ["General","Outpatient"], rating: 3.7, consult: "Free" },
  // Dhaka Uposhohor / extra
  { name: "Uttara Adhunik Medical College Hospital", city: "Dhaka · Uttara", type: "Private", phone: "+8801755546555", specialties: ["Multi-specialty","Cardiac"], rating: 4.3, consult: "৳1000" },
  { name: "Dhaka Shishu (Children) Hospital", city: "Dhaka", type: "Specialized", phone: "+88029128308", specialties: ["Pediatrics","Neonatal"], rating: 4.4, consult: "৳400" },
  { name: "National Institute of Neurosciences & Hospital", city: "Dhaka", type: "Specialized", phone: "+88029144832", specialties: ["Neurology","Neurosurgery"], rating: 4.3, consult: "৳300" },
  { name: "Kurmitola General Hospital", city: "Dhaka · Cantonment", type: "Public", phone: "+88028711011", specialties: ["General","Emergency"], rating: 4.0, consult: "৳200" },
];

function HospitalsPage() {
  const { t, lang } = useI18n();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"All"|"Public"|"Private"|"Specialized">("All");
  const [book, setBook] = useState<{ doctor: string; hospital: string } | null>(null);

  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const filtered = HOSPITALS.filter(h =>
      (filter === "All" || h.type === filter) &&
      (!qq || h.name.toLowerCase().includes(qq) || (h.nameBn ?? "").includes(qq) || h.city.toLowerCase().includes(qq) ||
        h.specialties.some(s => s.toLowerCase().includes(qq)) ||
        (h.doctors ?? []).some(d => d.name.toLowerCase().includes(qq) || d.specialty.toLowerCase().includes(qq)))
    );
    // Prioritise Dimla / Nilphamari when user searches dimla, nilphamari, ডিমলা
    const priorityTerms = ["dimla","ডিমলা","nilphamari","নীলফামারী"];
    const isPriority = priorityTerms.some(t => qq.includes(t));
    return filtered.sort((a, b) => {
      if (isPriority) {
        const ap = a.city.toLowerCase().includes("dimla") ? 0 : a.city.toLowerCase().includes("nilphamari") ? 1 : 2;
        const bp = b.city.toLowerCase().includes("dimla") ? 0 : b.city.toLowerCase().includes("nilphamari") ? 1 : 2;
        if (ap !== bp) return ap - bp;
      }
      return b.rating - a.rating;
    });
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
            {h.doctors && h.doctors.length > 0 && (
              <details className="mt-2 group">
                <summary className="cursor-pointer text-xs font-semibold text-primary flex items-center gap-1"><UserRound className="size-3"/>Doctors ({h.doctors.length})</summary>
                <ul className="mt-2 space-y-2 text-xs">
                  {h.doctors.map(d => (
                    <li key={d.name} className="rounded-lg bg-white/5 p-2">
                      <div className="font-medium">{d.name}</div>
                      <div className="text-muted-foreground">{d.specialty}</div>
                      {d.chamber && <div className="text-[11px] text-muted-foreground">📍 {d.chamber}</div>}
                      {d.days && <div className="text-[11px] text-muted-foreground">🕒 {d.days}</div>}
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[11px] text-primary">Fee: {d.fee ?? "—"}</span>
                        <div className="flex gap-2">
                          <button onClick={()=>setBook({doctor:d.name, hospital:h.name})} className="text-[11px] px-2 py-0.5 rounded gradient-bg text-black font-semibold">Book</button>
                          {d.phone && <a href={`tel:${d.phone}`} className="text-[11px] underline">Call</a>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </GlassCard>
        ))}
        {list.length === 0 && <div className="text-sm text-muted-foreground col-span-full text-center py-8">No hospitals match your search.</div>}
      </div>

      {book && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={()=>setBook(null)}>
          <GlassCard className="max-w-md w-full p-5" onClick={(e:any)=>e.stopPropagation()}>
            <h2 className="font-bold mb-1">Book appointment</h2>
            <div className="text-sm text-muted-foreground mb-3">{book.doctor} · {book.hospital}</div>
            <form onSubmit={(e)=>{e.preventDefault(); alert("Appointment requested. We'll confirm via SMS shortly."); setBook(null);}} className="space-y-2">
              <input required placeholder="Patient name" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <input required type="tel" placeholder="Phone (e.g. 017xxxxxxxx)" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <input required type="date" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <textarea rows={2} placeholder="Brief symptoms (optional)" className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent"/>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={()=>setBook(null)} className="square-btn glass flex-1">Cancel</button>
                <button type="submit" className="square-btn gradient-bg text-black flex-1">Request booking</button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}