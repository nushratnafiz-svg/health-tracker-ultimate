import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Stethoscope, AlertTriangle, Pill, Hospital, Activity, Loader2, Camera, X, ScanLine } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/diagnose")({
  head: () => ({ meta: [{ title: "AI Symptom Checker — Health Tracer" }] }),
  component: DiagnosePage,
});

type Result = {
  summary: string; urgency: "self-care"|"see-doctor-soon"|"urgent"|"emergency";
  possible_conditions: { name: string; likelihood: string; why: string }[];
  specialist: string; recommended_tests: string[]; self_care: string[]; red_flags: string[];
  otc_medicines: { name: string; for: string; typical_price_bdt: string; notes: string }[];
  hospitals_bd: { name: string; city: string; phone: string }[];
  disclaimer: string;
  visual_findings?: string;
};

const URGENCY_STYLE: Record<string, string> = {
  "self-care": "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
  "see-doctor-soon": "bg-amber-500/20 text-amber-400 border-amber-500/40",
  "urgent": "bg-orange-500/20 text-orange-400 border-orange-500/40",
  "emergency": "bg-destructive/20 text-destructive border-destructive/50",
};

function DiagnosePage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [gender, setGender] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [camOn, setCamOn] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [autoScan, setAutoScan] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Open / close camera
  useEffect(() => {
    if (!camOn) return;
    let cancelled = false;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (cancelled) { s.getTracks().forEach(t=>t.stop()); return; }
        streamRef.current = s;
        if (videoRef.current) { videoRef.current.srcObject = s; await videoRef.current.play().catch(()=>{}); }
      } catch (e: any) { toast.error(e?.message ?? "Camera blocked"); setCamOn(false); }
    })();
    return () => { cancelled = true; streamRef.current?.getTracks().forEach(t=>t.stop()); streamRef.current = null; };
  }, [camOn]);

  // Auto-detect motion/redness heuristic; trigger capture+analyze if "injury-like"
  useEffect(() => {
    if (!camOn || !autoScan) return;
    let raf = 0; let triggered = false;
    const tick = () => {
      const v = videoRef.current, c = canvasRef.current;
      if (v && c && v.readyState >= 2) {
        const w = 80, h = 60;
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.drawImage(v, 0, 0, w, h);
          const d = ctx.getImageData(0,0,w,h).data;
          let redish = 0;
          for (let i=0; i<d.length; i+=4) {
            const r=d[i], g=d[i+1], b=d[i+2];
            if (r > 110 && r > g*1.25 && r > b*1.25) redish++;
          }
          const ratio = redish / (w*h);
          if (ratio > 0.06 && !triggered) {
            triggered = true;
            capture(true);
            return;
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camOn, autoScan]);

  const capture = (auto = false) => {
    const v = videoRef.current;
    if (!v) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth || 720; c.height = v.videoHeight || 540;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const data = c.toDataURL("image/jpeg", 0.8);
    setImage(data);
    setCamOn(false);
    if (auto) {
      toast.message("Injury-like signal detected — analyzing");
      setTimeout(() => submit(data), 200);
    }
  };

  const submit = async (imgOverride?: string) => {
    const img = imgOverride ?? image;
    if (!symptoms.trim() && !img) return;
    setLoading(true); setRes(null);
    try {
      const r = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: symptoms || (img ? "Photo of possible injury — analyze visible findings." : ""), age: age || undefined, gender, notes, lang, image: img }),
      });
      if (!r.ok) throw new Error(await r.text());
      const data: Result = await r.json();
      setRes(data);
      if (user) {
        await supabase.from("journal_entries").insert({
          user_id: user.id, kind: "diagnosis",
          content: JSON.stringify({ input: { symptoms, age, gender, notes, hadImage: !!img }, result: data }),
        });
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to analyze");
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <header>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><Stethoscope className="size-7 text-primary"/> <span className="gradient-text">{t("aiDiagnosis")}</span></h1>
        <p className="text-sm text-muted-foreground mt-1">{t("diagnoseHint")}</p>
      </header>

      <GlassCard className="p-5 space-y-3">
        {/* Camera / injury scanner */}
        <div className="space-y-2">
          {!camOn && !image && (
            <button onClick={()=>setCamOn(true)} className="square-btn glass gap-2"><Camera className="size-4"/> {t("openCamera")} · {t("scanInjury")}</button>
          )}
          {camOn && (
            <div className="relative rounded-xl overflow-hidden ring-1 ring-white/10">
              <video ref={videoRef} playsInline muted className="w-full max-h-[60vh] bg-black"/>
              <canvas ref={canvasRef} className="hidden"/>
              <div className="absolute inset-x-0 top-0 p-2 flex items-center gap-2 text-xs">
                <span className="glass rounded-full px-2 py-1 flex items-center gap-1"><ScanLine className="size-3 animate-pulse text-primary"/> auto-scan {autoScan?"on":"off"}</span>
                <label className="glass rounded-full px-2 py-1 flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={autoScan} onChange={e=>setAutoScan(e.target.checked)} className="accent-primary"/> auto
                </label>
                <button onClick={()=>setCamOn(false)} className="ml-auto glass rounded-full p-1.5"><X className="size-3.5"/></button>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3 flex gap-2 justify-center">
                <button onClick={()=>capture(false)} className="gradient-bg text-black px-4 py-2 rounded-xl text-sm font-semibold">{t("capture")}</button>
              </div>
            </div>
          )}
          {image && (
            <div className="relative">
              <img src={image} alt="captured" className="w-full max-h-72 object-contain rounded-xl ring-1 ring-white/10 bg-black"/>
              <button onClick={()=>{ setImage(null); }} className="absolute top-2 right-2 glass rounded-full p-1.5"><X className="size-3.5"/></button>
              <p className="text-[11px] text-muted-foreground mt-1">Photo attached. AI will inspect it for visible injury.</p>
            </div>
          )}
        </div>

        <textarea value={symptoms} onChange={(e)=>setSymptoms(e.target.value)} rows={4}
          placeholder="e.g. fever 3 days, sore throat, body ache, mild cough"
          className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 outline-none focus:ring-primary"/>
        <div className="grid sm:grid-cols-3 gap-2">
          <input type="number" value={age} onChange={(e)=>setAge(e.target.value ? +e.target.value : "")} placeholder="Age" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <select value={gender} onChange={(e)=>setGender(e.target.value)} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
            <option value="">Gender</option><option>male</option><option>female</option><option>other</option>
          </select>
          <input value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Conditions / allergies" className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
        </div>
        <button onClick={()=>submit()} disabled={loading || (!symptoms.trim() && !image)} className="square-btn gradient-bg text-black w-full gap-2">
          {loading ? <><Loader2 className="size-4 animate-spin"/> Analyzing…</> : <><Activity className="size-4"/> {t("analyze")}</>}
        </button>
      </GlassCard>

      {res && (
        <div className="space-y-4">
          <GlassCard className="p-5 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-display text-xl">Summary</h2>
              <span className={`text-xs px-3 py-1 rounded-full border ${URGENCY_STYLE[res.urgency] ?? "glass"}`}>{res.urgency}</span>
            </div>
            <p className="text-sm">{res.summary}</p>
            {res.visual_findings && <p className="text-sm"><b className="text-primary">Visual: </b>{res.visual_findings}</p>}
            {res.urgency === "emergency" && (
              <a href="tel:999" className="square-btn bg-destructive text-destructive-foreground w-full gap-2 mt-2"><AlertTriangle className="size-4"/> Call 999 now</a>
            )}
          </GlassCard>

          <div className="grid md:grid-cols-2 gap-3">
            <GlassCard className="p-4">
              <h3 className="font-semibold mb-2">Possible conditions</h3>
              <ul className="space-y-2 text-sm">
                {res.possible_conditions?.map((c, i) => (
                  <li key={i} className="border-b border-white/5 pb-2 last:border-0">
                    <div className="flex justify-between"><b>{c.name}</b><span className="text-xs uppercase text-muted-foreground">{c.likelihood}</span></div>
                    <div className="text-xs text-muted-foreground">{c.why}</div>
                  </li>
                ))}
              </ul>
            </GlassCard>

            <GlassCard className="p-4">
              <h3 className="font-semibold mb-2">See a {res.specialist}</h3>
              <div className="text-xs text-muted-foreground mb-2">Recommended tests:</div>
              <ul className="text-sm list-disc list-inside space-y-0.5">{res.recommended_tests?.map((x,i)=><li key={i}>{x}</li>)}</ul>
              <div className="text-xs text-muted-foreground mt-3 mb-1">Self-care:</div>
              <ul className="text-sm list-disc list-inside space-y-0.5">{res.self_care?.map((x,i)=><li key={i}>{x}</li>)}</ul>
              {res.red_flags?.length > 0 && (<>
                <div className="text-xs text-destructive mt-3 mb-1">Red flags — seek care immediately:</div>
                <ul className="text-sm list-disc list-inside space-y-0.5 text-destructive">{res.red_flags.map((x,i)=><li key={i}>{x}</li>)}</ul>
              </>)}
            </GlassCard>
          </div>

          <GlassCard className="p-4">
            <h3 className="font-semibold mb-2 flex items-center gap-2"><Pill className="size-4 text-primary"/> Common OTC medicines (BD prices)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground"><tr><th className="text-left py-1">Name</th><th className="text-left">For</th><th className="text-left">Approx ৳</th><th className="text-left">Notes</th></tr></thead>
                <tbody>{res.otc_medicines?.map((m,i)=>(<tr key={i} className="border-t border-white/5"><td className="py-1.5 font-medium">{m.name}</td><td>{m.for}</td><td>{m.typical_price_bdt}</td><td className="text-muted-foreground text-xs">{m.notes}</td></tr>))}</tbody>
              </table>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">Always confirm with a pharmacist or doctor before taking any medicine.</p>
          </GlassCard>

          <GlassCard className="p-4">
            <h3 className="font-semibold mb-2 flex items-center gap-2"><Hospital className="size-4 text-primary"/> Suggested hospitals</h3>
            <ul className="space-y-2 text-sm">
              {res.hospitals_bd?.map((h, i) => (
                <li key={i} className="flex items-center justify-between gap-2 border-b border-white/5 pb-2 last:border-0">
                  <div><div className="font-medium">{h.name}</div><div className="text-xs text-muted-foreground">{h.city}</div></div>
                  <a href={`tel:${h.phone}`} className="square-btn gradient-bg text-black w-auto px-3">{t("call")}</a>
                </li>
              ))}
            </ul>
            <Link to="/hospitals" className="text-xs text-primary mt-2 inline-block">View full hospital directory →</Link>
          </GlassCard>

          <p className="text-[11px] text-muted-foreground text-center">{res.disclaimer}</p>
        </div>
      )}
    </div>
  );
}