import { useRef, useState } from "react";
import { GlassCard } from "./GlassCard";
import { Camera, ChefHat, Sparkles, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

type Recipe = {
  name: string; cuisine: string; difficulty: string; minutes: number;
  kcal_per_serving: number; servings: number; ingredients: string[];
  steps: string[]; benefits: string[]; tags: string[];
};

export function RecipeScanner() {
  const { lang } = useI18n();
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ detected_ingredients: string[]; recipes: Recipe[] } | null>(null);
  const [open, setOpen] = useState<Recipe | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = (f: File | null) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(f);
  };

  const scan = async () => {
    if (!image && !text.trim()) { toast.error("Add a photo or list ingredients"); return; }
    setLoading(true); setData(null);
    try {
      const r = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, ingredients: text, lang }),
      });
      if (!r.ok) throw new Error(await r.text());
      setData(await r.json());
    } catch (e: any) {
      toast.error(e.message);
    } finally { setLoading(false); }
  };

  return (
    <GlassCard className="p-5 space-y-3">
      <h3 className="font-semibold flex items-center gap-2"><ChefHat className="size-4 text-primary"/> Recipe scanner</h3>
      <p className="text-xs text-muted-foreground">Snap your fridge or list ingredients. AI suggests 3 healthy recipes you can cook now.</p>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 space-y-2">
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e)=>onFile(e.target.files?.[0] ?? null)}/>
          <button onClick={()=>fileRef.current?.click()} className="w-full h-32 glass rounded-xl border border-dashed border-white/10 flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground hover:bg-white/5">
            {image ? <img src={image} alt="ingredients" className="max-h-28 rounded-lg"/> : <><Camera className="size-6"/> Take a photo of ingredients</>}
          </button>
          {image && <button onClick={()=>setImage(null)} className="text-xs text-muted-foreground inline-flex items-center gap-1"><X className="size-3"/>Remove photo</button>}
        </div>
        <div className="flex-1 space-y-2">
          <textarea value={text} onChange={(e)=>setText(e.target.value)} rows={4} placeholder="…or list ingredients: eggs, tomato, onion, rice…" className="w-full glass rounded-xl px-3 py-2 text-sm outline-none"/>
          <button disabled={loading} onClick={scan} className="w-full gradient-bg text-black rounded-xl py-2 text-sm font-semibold flex items-center justify-center gap-1">
            {loading ? <><Loader2 className="size-4 animate-spin"/> Generating…</> : <><Sparkles className="size-4"/> Get healthy recipes</>}
          </button>
        </div>
      </div>

      {data && (
        <div className="space-y-3">
          {data.detected_ingredients?.length > 0 && (
            <div className="text-xs"><b>Detected:</b> {data.detected_ingredients.join(", ")}</div>
          )}
          <div className="grid sm:grid-cols-3 gap-3">
            {data.recipes.map((r, i) => (
              <button key={i} onClick={()=>setOpen(r)} className="glass rounded-xl p-3 text-left hover:bg-white/5 transition">
                <div className="font-semibold text-sm">{r.name}</div>
                <div className="text-[11px] text-muted-foreground">{r.cuisine} · {r.minutes}min · {r.difficulty}</div>
                <div className="text-[11px] font-mono text-primary mt-1">{r.kcal_per_serving} kcal · {r.servings} serving</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {r.tags?.slice(0,3).map(t => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/20">{t}</span>)}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={()=>setOpen(null)}>
          <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-3" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl font-bold gradient-text">{open.name}</h3>
                <p className="text-xs text-muted-foreground">{open.cuisine} · {open.minutes}min · {open.kcal_per_serving} kcal · {open.servings} serving · {open.difficulty}</p>
              </div>
              <button onClick={()=>setOpen(null)} className="glass p-1.5 rounded-lg"><X className="size-4"/></button>
            </div>
            <div>
              <div className="text-xs font-semibold mb-1">Ingredients</div>
              <ul className="text-sm list-disc pl-5 space-y-0.5">{open.ingredients.map((x,i)=><li key={i}>{x}</li>)}</ul>
            </div>
            <div>
              <div className="text-xs font-semibold mb-1">Steps</div>
              <ol className="text-sm list-decimal pl-5 space-y-1">{open.steps.map((x,i)=><li key={i}>{x}</li>)}</ol>
            </div>
            {open.benefits?.length > 0 && (
              <div>
                <div className="text-xs font-semibold mb-1 text-primary">Health benefits</div>
                <ul className="text-xs list-disc pl-5">{open.benefits.map((x,i)=><li key={i}>{x}</li>)}</ul>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </GlassCard>
  );
}