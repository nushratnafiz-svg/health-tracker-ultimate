import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { motion } from "framer-motion";
import { Activity, Droplet, Flame, Moon, HeartPulse, Apple, Sparkles, Brain, Smile, ArrowRight, Download, Stethoscope, Layers, Users, Pill, Store, Hospital, TestTube, ChefHat } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Health Tracer" }] }),
  component: Dashboard,
});

const todayStart = () => { const d = new Date(); d.setHours(0,0,0,0); return d.toISOString(); };

function Dashboard() {
  const { user } = useAuth();
  const uid = user!.id;
  const [installEvt, setInstallEvt] = useState<any>(null);
  useEffect(() => {
    const h = (e: any) => { e.preventDefault(); setInstallEvt(e); };
    window.addEventListener("beforeinstallprompt", h as any);
    return () => window.removeEventListener("beforeinstallprompt", h as any);
  }, []);

  const profile = useQuery({
    queryKey: ["profile", uid],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
      return data;
    },
  });

  const today = useQuery({
    queryKey: ["today", uid],
    queryFn: async () => {
      const since = todayStart();
      const [steps, hr, water, meals, sleep, prayers, mood, study] = await Promise.all([
        supabase.from("health_logs").select("value").eq("type","steps").gte("logged_at", since),
        supabase.from("health_logs").select("value").eq("type","heart_rate").gte("logged_at", since).order("logged_at",{ascending:false}).limit(1),
        supabase.from("water_logs").select("amount_ml").gte("logged_at", since),
        supabase.from("meals").select("calories").gte("logged_at", since),
        supabase.from("sleep_logs").select("bedtime,wake_time,quality").order("created_at",{ascending:false}).limit(1),
        supabase.from("prayer_logs").select("prayer").eq("date", new Date().toISOString().slice(0,10)),
        supabase.from("mood_logs").select("mood").gte("logged_at", since).order("logged_at",{ascending:false}).limit(1),
        supabase.from("study_sessions").select("duration_min").gte("started_at", since),
      ]);
      return {
        steps: (steps.data ?? []).reduce((a,r)=>a+Number(r.value||0),0),
        hr: hr.data?.[0]?.value ?? null,
        water: (water.data ?? []).reduce((a,r)=>a+Number(r.amount_ml||0),0),
        calories: (meals.data ?? []).reduce((a,r)=>a+Number(r.calories||0),0),
        sleep: sleep.data?.[0] ?? null,
        prayers: (prayers.data ?? []).length,
        mood: mood.data?.[0]?.mood ?? null,
        study: (study.data ?? []).reduce((a,r)=>a+Number(r.duration_min||0),0),
      };
    },
  });

  const stepGoal = profile.data?.daily_step_goal ?? 10000;
  const waterGoal = profile.data?.daily_water_goal_ml ?? 2500;
  const calGoal = profile.data?.daily_calorie_goal ?? 2200;
  const t = today.data;

  const healthScore = (() => {
    if (!t) return 0;
    const s = Math.min(1, t.steps/stepGoal)*30;
    const w = Math.min(1, t.water/waterGoal)*20;
    const c = (1 - Math.min(1, Math.abs((t.calories - calGoal)/calGoal)))*15;
    const sl = t.sleep ? 15 : 0;
    const p = (t.prayers/5)*10;
    const st = Math.min(1, t.study/60)*10;
    return Math.round(s+w+c+sl+p+st);
  })();

  return (
    <div className="space-y-6 max-w-7xl">
      <header className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Hello, <span className="gradient-text">{profile.data?.full_name?.split(" ")[0] ?? "friend"}</span></h1>
          <p className="text-muted-foreground text-sm">Your health snapshot for {new Date().toLocaleDateString(undefined,{weekday:"long", month:"long", day:"numeric"})} · <span className="text-primary">Resets at midnight · history kept in charts</span></p>
        </div>
        <div className="flex items-center gap-2">
          {installEvt && (
            <button onClick={async ()=>{ installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome) setInstallEvt(null); }} className="text-sm gradient-bg text-black rounded-xl px-3 py-2 inline-flex items-center gap-1 font-semibold">
              <Download className="size-3.5"/> Install app
            </button>
          )}
          <Link to="/insights" className="text-sm glass rounded-xl px-3 py-2 inline-flex items-center gap-1">AI insights <ArrowRight className="size-3" /></Link>
        </div>
      </header>

      <Speedometer score={healthScore} />

      <div className="grid sm:grid-cols-3 gap-2">
        <QuickLink to="/diagnose" icon={Stethoscope} label="Scan injury / symptoms" />
        <QuickLink to="/modes" icon={Layers} label="Modes & soundscapes" />
        <QuickLink to="/mind" icon={Smile} label="Mind games & calm" />
      </div>

      <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <QuickLink to="/caretakers" icon={Users} label="Book caretaker" />
        <QuickLink to="/pharmacies" icon={Store} label="Pharmacies" />
        <QuickLink to="/medicines" icon={Pill} label="Medicines" />
        <QuickLink to="/hospitals" icon={Hospital} label="Hospitals" />
        <QuickLink to="/diagnostics" icon={TestTube} label="Lab tests" />
        <QuickLink to="/nutrition" icon={ChefHat} label="Recipe scanner" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Widget icon={Activity} label="Steps" value={t?.steps ?? 0} goal={stepGoal} suffix="" />
        <Widget icon={Droplet} label="Water" value={t?.water ?? 0} goal={waterGoal} suffix="ml" />
        <Widget icon={Flame} label="Calories" value={t?.calories ?? 0} goal={calGoal} suffix="kcal" />
        <Widget icon={Brain} label="Study" value={t?.study ?? 0} goal={60} suffix="min" />
        <SimpleWidget icon={HeartPulse} label="Heart rate" value={t?.hr ? `${t.hr} bpm` : "—"} link="/health" />
        <SimpleWidget icon={Moon} label="Sleep" value={t?.sleep ? `${sleepHours(t.sleep)}h` : "Log it"} link="/sleep" />
        <SimpleWidget icon={Sparkles} label="Prayers" value={`${t?.prayers ?? 0}/5`} link="/islamic" />
        <SimpleWidget icon={Smile} label="Mood" value={t?.mood ?? "Tap to log"} link="/mind" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Link to="/nutrition" className="glass rounded-2xl p-5 hover:bg-white/5 transition">
          <Apple className="size-5 text-accent" />
          <h3 className="font-display font-semibold mt-3">Log a meal</h3>
          <p className="text-sm text-muted-foreground">Quick add or use the calorie calculator.</p>
        </Link>
        <Link to="/study" className="glass rounded-2xl p-5 hover:bg-white/5 transition">
          <Brain className="size-5 text-accent" />
          <h3 className="font-display font-semibold mt-3">Start a focus session</h3>
          <p className="text-sm text-muted-foreground">Pomodoro · deep work · focus sounds.</p>
        </Link>
        <Link to="/mind" className="glass rounded-2xl p-5 hover:bg-white/5 transition">
          <Smile className="size-5 text-accent" />
          <h3 className="font-display font-semibold mt-3">Calm-down mode</h3>
          <p className="text-sm text-muted-foreground">Breathing, sounds, mini-games.</p>
        </Link>
      </div>
    </div>
  );
}

function Widget({ icon: Icon, label, value, goal, suffix }: { icon: any; label: string; value: number; goal: number; suffix: string }) {
  const pct = Math.min(100, Math.round((value / goal) * 100));
  return (
    <GlassCard>
      <div className="flex items-center justify-between">
        <div className="size-9 rounded-lg gradient-bg flex items-center justify-center text-black"><Icon className="size-4" /></div>
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      </div>
      <div className="mt-3 font-display text-2xl font-bold">{Math.round(value).toLocaleString()}<span className="text-sm text-muted-foreground ml-1">{suffix}</span></div>
      <div className="text-xs text-muted-foreground">Goal {goal.toLocaleString()} {suffix}</div>
      <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full gradient-bg" style={{ width: `${pct}%` }} />
      </div>
    </GlassCard>
  );
}

function SimpleWidget({ icon: Icon, label, value, link }: { icon: any; label: string; value: any; link: string }) {
  return (
    <Link to={link as any} className="glass rounded-2xl p-4 block hover:bg-white/5 transition">
      <div className="flex items-center justify-between">
        <div className="size-9 rounded-lg gradient-bg flex items-center justify-center text-black"><Icon className="size-4" /></div>
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      </div>
      <div className="mt-3 font-display text-lg font-bold">{value}</div>
    </Link>
  );
}

function sleepHours(s: { bedtime: string; wake_time: string }) {
  const ms = new Date(s.wake_time).getTime() - new Date(s.bedtime).getTime();
  return (ms / 3_600_000).toFixed(1);
}

function Speedometer({ score }: { score: number }) {
  // Semi-circular gauge 0..100. Arc length ≈ π*r
  const r = 110, cx = 140, cy = 130;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const angle = Math.PI * (1 - pct); // π..0
  const x = cx + r * Math.cos(angle);
  const y = cy - r * Math.sin(angle);
  const arcLen = Math.PI * r;
  const label = score >= 80 ? "Excellent" : score >= 60 ? "Strong" : score >= 40 ? "Building" : score >= 20 ? "Low" : "Start now";
  return (
    <GlassCard className="p-5 flex flex-wrap items-center gap-6">
      <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="relative">
        <svg width={280} height={170} viewBox="0 0 280 170">
          <defs>
            <linearGradient id="gaugeGrad" x1="0" x2="1">
              <stop offset="0%" stopColor="var(--neon-blue)"/>
              <stop offset="100%" stopColor="var(--neon-green)"/>
            </linearGradient>
          </defs>
          <path d={`M ${cx-r} ${cy} A ${r} ${r} 0 0 1 ${cx+r} ${cy}`} stroke="color-mix(in oklab, white 10%, transparent)" strokeWidth={16} fill="none" strokeLinecap="round"/>
          <path d={`M ${cx-r} ${cy} A ${r} ${r} 0 0 1 ${cx+r} ${cy}`} stroke="url(#gaugeGrad)" strokeWidth={16} fill="none" strokeLinecap="round"
            strokeDasharray={`${pct*arcLen} ${arcLen}`}/>
          <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--foreground)" strokeWidth={3} strokeLinecap="round"/>
          <circle cx={cx} cy={cy} r={8} fill="var(--foreground)"/>
          <text x={cx} y={cy-30} textAnchor="middle" className="fill-foreground" style={{ font: "bold 36px var(--font-display)" }}>{score}</text>
          <text x={cx} y={cy-10} textAnchor="middle" className="fill-muted-foreground" style={{ font: "10px var(--font-sans)" }}>/ 100</text>
        </svg>
      </motion.div>
      <div className="flex-1 min-w-[200px]">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Health speed</div>
        <h2 className="font-display text-2xl font-semibold gradient-text">{label}</h2>
        <p className="text-sm text-muted-foreground mt-1">Live score from steps, water, calories, sleep, prayers and study. Tap the floating coach for tips.</p>
      </div>
    </GlassCard>
  );
}

function QuickLink({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <Link to={to as any} className="glass rounded-2xl p-4 flex items-center gap-3 hover:bg-white/5 transition">
      <div className="size-10 rounded-xl gradient-bg flex items-center justify-center text-black"><Icon className="size-5"/></div>
      <div className="text-sm font-medium">{label}</div>
    </Link>
  );
}