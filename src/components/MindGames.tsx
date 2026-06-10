import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "./GlassCard";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

export type GameMode = "focus" | "calm" | "anger" | "default";

/* ============ Reaction Time ============ */
function Reaction() {
  const [state, setState] = useState<"idle"|"wait"|"go"|"done">("idle");
  const [startedAt, setStartedAt] = useState(0);
  const [ms, setMs] = useState<number|null>(null);
  const begin = () => {
    setState("wait"); setMs(null);
    const d = 800 + Math.random()*2200;
    window.setTimeout(() => { setStartedAt(performance.now()); setState("go"); }, d);
  };
  const click = () => {
    if (state === "wait") { setState("idle"); setMs(-1); return; }
    if (state === "go") { setMs(Math.round(performance.now()-startedAt)); setState("done"); }
    else begin();
  };
  const color = state==="go" ? "bg-emerald-500" : state==="wait" ? "bg-amber-500" : "bg-white/10";
  const label = state==="idle" ? "Tap to start" : state==="wait" ? "Wait…" : state==="go" ? "TAP!" : ms===-1 ? "Too early — retry" : `${ms} ms`;
  return (
    <button onClick={click} className={`w-full aspect-[2/1] rounded-2xl ${color} text-2xl font-display font-bold transition-colors`}>{label}</button>
  );
}

/* ============ Memory Match ============ */
function Memory({ size = 4 }: { size?: number }) {
  const emojis = useMemo(() => ["🌿","🩺","💧","🌙","☀️","💚","🧘","🍎","🏃","🌸","🌊","🔥"].slice(0, (size*size)/2), [size]);
  const [cards, setCards] = useState<{e:string; open:boolean; done:boolean}[]>([]);
  const [pick, setPick] = useState<number[]>([]);
  const reset = () => {
    const arr = [...emojis, ...emojis].sort(()=>Math.random()-0.5).map(e=>({e, open:false, done:false}));
    setCards(arr); setPick([]);
  };
  useEffect(()=>{ reset(); }, [size]);
  const flip = (i: number) => {
    if (cards[i].open || cards[i].done || pick.length===2) return;
    const next = cards.map((c,idx)=>idx===i?{...c, open:true}:c);
    setCards(next);
    const np = [...pick, i]; setPick(np);
    if (np.length===2) {
      const [a,b] = np;
      if (next[a].e===next[b].e) {
        setTimeout(()=>{ setCards(cs=>cs.map((c,idx)=> idx===a||idx===b?{...c, done:true}:c)); setPick([]);}, 350);
      } else {
        setTimeout(()=>{ setCards(cs=>cs.map((c,idx)=> idx===a||idx===b?{...c, open:false}:c)); setPick([]);}, 700);
      }
    }
  };
  const done = cards.length>0 && cards.every(c=>c.done);
  return (
    <div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${size}, minmax(0,1fr))` }}>
        {cards.map((c, i) => (
          <button key={i} onClick={()=>flip(i)} className={`aspect-square rounded-xl text-2xl flex items-center justify-center transition ${c.open||c.done?"gradient-bg":"glass"}`}>
            {c.open || c.done ? c.e : ""}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between mt-2 text-xs">
        <span className="text-muted-foreground">{done ? "🎉 Cleared!" : `${cards.filter(c=>c.done).length}/${cards.length} matched`}</span>
        <button onClick={reset} className="glass rounded-lg px-2 py-1">Reset</button>
      </div>
    </div>
  );
}

/* ============ Stroop / Color Match ============ */
const COLORS = [
  { name: "RED", hex: "#ef4444" }, { name: "GREEN", hex: "#10b981" },
  { name: "BLUE", hex: "#3b82f6" }, { name: "YELLOW", hex: "#f59e0b" },
];
function Stroop() {
  const [w, setW] = useState(COLORS[0]);
  const [c, setC] = useState(COLORS[1]);
  const [score, setScore] = useState(0);
  const next = () => {
    const a = COLORS[Math.floor(Math.random()*COLORS.length)];
    const b = COLORS[Math.floor(Math.random()*COLORS.length)];
    setW(a); setC(b);
  };
  useEffect(next, []);
  const choose = (n: string) => { if (n === c.name) setScore(s=>s+1); else setScore(s=>Math.max(0,s-1)); next(); };
  return (
    <div className="space-y-2">
      <div className="text-center text-4xl font-display font-bold" style={{ color: c.hex }}>{w.name}</div>
      <div className="grid grid-cols-4 gap-2">
        {COLORS.map(o => <button key={o.name} onClick={()=>choose(o.name)} className="glass rounded-xl py-2 text-xs font-semibold">{o.name}</button>)}
      </div>
      <div className="text-xs text-center text-muted-foreground">Score: {score}</div>
    </div>
  );
}

/* ============ Breathing (calm/anger) ============ */
function Breathing({ pattern }: { pattern: [number,number,number,number] }) {
  const [phase, setPhase] = useState(0);
  const labels = ["Inhale","Hold","Exhale","Hold"];
  useEffect(() => {
    const id = setInterval(() => setPhase(p => (p+1)%4), pattern[phase]*1000);
    return () => clearInterval(id);
  }, [phase, pattern]);
  const scale = phase===0 ? 1.4 : phase===2 ? 0.8 : 1.1;
  return (
    <div className="text-center py-2">
      <motion.div animate={{ scale }} transition={{ duration: pattern[phase], ease: "easeInOut" }} className="mx-auto size-40 rounded-full gradient-bg ring-glow"/>
      <div className="mt-2 font-display text-lg">{labels[phase]} · {pattern[phase]}s</div>
    </div>
  );
}

/* ============ Smash (anger) ============ */
function Smash() {
  const [hits, setHits] = useState<{id:number;x:number;y:number}[]>([]);
  const onClick = (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    setHits(h => [...h, { id: Date.now()+Math.random(), x: e.clientX-r.left, y: e.clientY-r.top }].slice(-30));
  };
  return (
    <div onClick={onClick} className="relative aspect-video glass rounded-2xl overflow-hidden cursor-crosshair select-none">
      <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Tap rapidly to release tension</div>
      {hits.map(h => (
        <motion.div key={h.id} initial={{ scale:0, opacity:1 }} animate={{ scale:2.5, opacity:0 }} transition={{ duration: 0.6 }}
          className="absolute size-12 rounded-full bg-destructive/60 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ left:h.x, top:h.y }} />
      ))}
    </div>
  );
}

export function MindGames({ mode = "default" }: { mode?: GameMode }) {
  const { t } = useI18n();
  const list = mode === "focus"
    ? [{ k:"reaction", title: t("reaction"), node: <Reaction/> }, { k:"stroop", title: t("colorMatch"), node: <Stroop/> }]
    : mode === "calm"
    ? [{ k:"breath", title: "Box breathing", node: <Breathing pattern={[4,4,4,4]}/> }, { k:"memory", title: t("memory"), node: <Memory size={4}/> }]
    : mode === "anger"
    ? [{ k:"smash", title: "Smash board", node: <Smash/> }, { k:"breath", title: "4-7-8 breathing", node: <Breathing pattern={[4,7,8,0]}/> }]
    : [
        { k:"reaction", title: t("reaction"), node: <Reaction/> },
        { k:"memory", title: t("memory"), node: <Memory size={4}/> },
        { k:"stroop", title: t("colorMatch"), node: <Stroop/> },
        { k:"breath", title: "Box breathing", node: <Breathing pattern={[4,4,4,4]}/> },
      ];

  return (
    <div className="grid md:grid-cols-2 gap-3">
      {list.map(g => (
        <GlassCard key={g.k} className="p-4 space-y-2">
          <h4 className="font-semibold text-sm">{g.title}</h4>
          {g.node}
        </GlassCard>
      ))}
    </div>
  );
}