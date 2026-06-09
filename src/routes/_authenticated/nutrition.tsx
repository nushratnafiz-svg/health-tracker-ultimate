import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { ProgressRing } from "@/components/ProgressRing";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Droplet, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/nutrition")({
  head: () => ({ meta: [{ title: "Nutrition — Health Tracer" }] }),
  component: NutritionPage,
});

const todayStart = () => { const d = new Date(); d.setHours(0,0,0,0); return d.toISOString(); };

function NutritionPage() {
  const { user } = useAuth();
  const uid = user!.id;
  const qc = useQueryClient();
  const [meal, setMeal] = useState({ meal_type: "breakfast", name: "", calories: "", protein: "", carbs: "", fat: "" });

  const profile = useQuery({ queryKey:["profile",uid], queryFn: async () => (await supabase.from("profiles").select("*").eq("id",uid).maybeSingle()).data });
  const meals = useQuery({ queryKey:["meals", uid], queryFn: async () => (await supabase.from("meals").select("*").gte("logged_at", todayStart()).order("logged_at",{ascending:false})).data ?? [] });
  const water = useQuery({ queryKey:["water", uid], queryFn: async () => (await supabase.from("water_logs").select("amount_ml").gte("logged_at", todayStart())).data ?? [] });

  const goal = profile.data?.daily_calorie_goal ?? 2200;
  const waterGoal = profile.data?.daily_water_goal_ml ?? 2500;
  const totals = useMemo(() => (meals.data ?? []).reduce((a, m) => ({
    c: a.c + Number(m.calories||0), p: a.p + Number(m.protein||0), cb: a.cb + Number(m.carbs||0), f: a.f + Number(m.fat||0),
  }), { c:0, p:0, cb:0, f:0 }), [meals.data]);
  const waterTotal = (water.data ?? []).reduce((a,r) => a + Number(r.amount_ml||0), 0);

  const addMeal = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("meals").insert({
        user_id: uid, meal_type: meal.meal_type, name: meal.name,
        calories: Number(meal.calories||0), protein: Number(meal.protein||0),
        carbs: Number(meal.carbs||0), fat: Number(meal.fat||0),
      });
      if (error) throw error;
    },
    onSuccess: () => { setMeal({ meal_type: "breakfast", name: "", calories: "", protein: "", carbs: "", fat: "" }); qc.invalidateQueries({queryKey:["meals"]}); qc.invalidateQueries({queryKey:["today"]}); toast.success("Meal added"); },
  });

  const addWater = useMutation({
    mutationFn: async (amount: number) => {
      const { error } = await supabase.from("water_logs").insert({ user_id: uid, amount_ml: amount });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["water"]}); qc.invalidateQueries({queryKey:["today"]}); }
  });

  // Mifflin-St Jeor (assume default gender male if missing)
  const bmr = useMemo(() => {
    const p = profile.data; if (!p?.height_cm || !p?.weight_kg || !p?.age) return null;
    const base = 10*Number(p.weight_kg) + 6.25*Number(p.height_cm) - 5*Number(p.age);
    return Math.round(p.gender === "female" ? base - 161 : base + 5);
  }, [profile.data]);

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="font-display text-3xl font-bold">Nutrition & <span className="gradient-text">hydration</span></h1>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="p-6 flex items-center gap-4">
          <ProgressRing value={totals.c} max={goal} size={110} stroke={10}>
            <div className="text-center"><div className="font-display text-xl font-bold">{Math.round(totals.c)}</div><div className="text-[10px] text-muted-foreground">/ {goal} kcal</div></div>
          </ProgressRing>
          <div className="text-xs space-y-1">
            <div>Protein <b>{Math.round(totals.p)}g</b></div>
            <div>Carbs <b>{Math.round(totals.cb)}g</b></div>
            <div>Fat <b>{Math.round(totals.f)}g</b></div>
            {bmr && <div className="text-muted-foreground mt-2">BMR ≈ {bmr} kcal · Maintenance ≈ {Math.round(bmr*1.4)} kcal</div>}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div className="font-semibold flex items-center gap-2"><Droplet className="size-4 text-accent" /> Water</div>
            <div className="text-sm">{waterTotal} / {waterGoal} ml</div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-white/5"><div className="h-full gradient-bg rounded-full" style={{width:`${Math.min(100, (waterTotal/waterGoal)*100)}%`}}/></div>
          <div className="mt-4 flex gap-2 flex-wrap">
            {[150,250,500].map(a => <button key={a} onClick={()=>addWater.mutate(a)} className="glass rounded-xl px-3 py-2 text-sm">+{a} ml</button>)}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-semibold mb-2">Quick calorie tips</h3>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-5">
            <li>Weight loss: BMR × 1.2 − 500</li>
            <li>Maintain: BMR × 1.4</li>
            <li>Gain: BMR × 1.5 + 300</li>
            <li>Aim 1.6–2.2 g protein / kg</li>
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Add a meal</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2">
          <select value={meal.meal_type} onChange={(e)=>setMeal({...meal, meal_type:e.target.value})} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
            <option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option>
          </select>
          <input placeholder="Food" value={meal.name} onChange={(e)=>setMeal({...meal,name:e.target.value})} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 col-span-2"/>
          <input placeholder="kcal" type="number" value={meal.calories} onChange={(e)=>setMeal({...meal,calories:e.target.value})} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <input placeholder="P/C/F (g)" type="number" value={meal.protein} onChange={(e)=>setMeal({...meal,protein:e.target.value})} className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"/>
          <button onClick={()=>addMeal.mutate()} disabled={!meal.name||!meal.calories} className="gradient-bg text-black font-semibold rounded-xl px-3 py-2 text-sm inline-flex items-center justify-center gap-1"><Plus className="size-4"/> Add</button>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Today's meals</h3>
        <ul className="text-sm divide-y divide-white/5">
          {(meals.data ?? []).map(m => (
            <li key={m.id} className="py-2 flex justify-between">
              <span><span className="text-xs uppercase text-muted-foreground mr-2">{m.meal_type}</span>{m.name}</span>
              <span className="font-mono">{Math.round(Number(m.calories))} kcal</span>
            </li>
          ))}
          {(meals.data ?? []).length === 0 && <li className="py-2 text-muted-foreground">No meals logged today.</li>}
        </ul>
      </GlassCard>
    </div>
  );
}