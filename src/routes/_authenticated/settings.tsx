import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SKINS, useTheme } from "@/lib/theme";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — Health Tracer" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth(); const uid = user!.id; const qc = useQueryClient();
  const { skin, setSkin, density, setDensity, theme, toggle } = useTheme();
  const profile = useQuery({ queryKey:["profile",uid], queryFn: async () => (await supabase.from("profiles").select("*").eq("id",uid).maybeSingle()).data });
  const [form, setForm] = useState<any>({});
  useEffect(()=>{ if (profile.data) setForm(profile.data); }, [profile.data]);

  const save = useMutation({
    mutationFn: async () => {
      const { id, created_at, updated_at, ...patch } = form;
      const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["profile"]}); toast.success("Saved"); },
  });

  const update = (k:string, v:any) => setForm({...form, [k]:v});

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Settings</h1>
      <GlassCard className="p-5 space-y-4">
        <h3 className="font-semibold">Appearance</h3>
        <div>
          <div className="text-xs text-muted-foreground mb-2">Color skin</div>
          <div className="flex flex-wrap gap-2">
            {SKINS.map(s => (
              <button key={s.id} onClick={()=>setSkin(s.id)} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs glass ${skin===s.id?"ring-glow":""}`}>
                <span className="size-5 rounded-full" style={{ background: s.swatch }} />
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={()=>setDensity(density==="minimal"?"comfy":"minimal")} className={`rounded-xl px-3 py-2 text-xs glass ${density==="minimal"?"ring-glow":""}`}>
            {density==="minimal"?"Minimalist: ON":"Minimalist: OFF"}
          </button>
          <button onClick={toggle} className="rounded-xl px-3 py-2 text-xs glass">
            Theme: {theme==="dark"?"Dark":"Light"}
          </button>
        </div>
      </GlassCard>
      <GlassCard className="p-5 space-y-3">
        <h3 className="font-semibold">Profile</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <Field label="Full name"><input value={form.full_name ?? ""} onChange={(e)=>update("full_name",e.target.value)} className="input"/></Field>
          <Field label="Age"><input type="number" value={form.age ?? ""} onChange={(e)=>update("age",Number(e.target.value)||null)} className="input"/></Field>
          <Field label="Gender"><select value={form.gender ?? ""} onChange={(e)=>update("gender",e.target.value||null)} className="input"><option value="">—</option><option>male</option><option>female</option><option>other</option></select></Field>
          <Field label="Height (cm)"><input type="number" value={form.height_cm ?? ""} onChange={(e)=>update("height_cm",Number(e.target.value)||null)} className="input"/></Field>
          <Field label="Weight (kg)"><input type="number" value={form.weight_kg ?? ""} onChange={(e)=>update("weight_kg",Number(e.target.value)||null)} className="input"/></Field>
          <Field label="Goal"><select value={form.goal ?? ""} onChange={(e)=>update("goal",e.target.value||null)} className="input"><option value="">—</option><option>lose</option><option>maintain</option><option>gain</option></select></Field>
          <Field label="Blood group"><input value={form.blood_group ?? ""} onChange={(e)=>update("blood_group",e.target.value)} className="input"/></Field>
          <Field label="Language"><select value={form.language ?? "en"} onChange={(e)=>update("language",e.target.value)} className="input"><option value="en">English</option><option value="bn">Bangla</option><option value="ar">Arabic</option><option value="hi">Hindi</option></select></Field>
          <Field label="Allergies"><input value={form.allergies ?? ""} onChange={(e)=>update("allergies",e.target.value)} className="input"/></Field>
          <Field label="Conditions"><input value={form.conditions ?? ""} onChange={(e)=>update("conditions",e.target.value)} className="input"/></Field>
        </div>
        <h3 className="font-semibold mt-4">Daily goals</h3>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <Field label="Steps"><input type="number" value={form.daily_step_goal ?? 10000} onChange={(e)=>update("daily_step_goal",Number(e.target.value))} className="input"/></Field>
          <Field label="Water (ml)"><input type="number" value={form.daily_water_goal_ml ?? 2500} onChange={(e)=>update("daily_water_goal_ml",Number(e.target.value))} className="input"/></Field>
          <Field label="Calories"><input type="number" value={form.daily_calorie_goal ?? 2200} onChange={(e)=>update("daily_calorie_goal",Number(e.target.value))} className="input"/></Field>
        </div>
        <label className="text-sm flex items-center gap-2 mt-2">
          <input type="checkbox" checked={!!form.prayer_enabled} onChange={(e)=>update("prayer_enabled", e.target.checked)} /> Show prayer tracker
        </label>
        <button onClick={()=>save.mutate()} className="gradient-bg text-black font-semibold rounded-xl px-4 py-2">Save</button>
      </GlassCard>
      <style>{`.input{width:100%;border-radius:0.75rem;background:rgba(255,255,255,.05);padding:.5rem .75rem;outline:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><div className="text-xs text-muted-foreground mb-1">{label}</div>{children}</label>;
}