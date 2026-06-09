import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, Square } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/study")({
  head: () => ({ meta: [{ title: "Study & Focus — Health Tracer" }] }),
  component: StudyPage,
});

const SOUNDS = [
  { name: "Rain", url: "https://cdn.pixabay.com/audio/2022/03/15/audio_2c8d92f81b.mp3" },
  { name: "Lo-fi", url: "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3" },
  { name: "White noise", url: "https://cdn.pixabay.com/audio/2023/01/27/audio_0db97a3a1f.mp3" },
];

function StudyPage() {
  const { user } = useAuth();
  const uid = user!.id;
  const qc = useQueryClient();
  const [duration, setDuration] = useState(25*60);
  const [left, setLeft] = useState(duration);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState("");
  const startedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft(l => {
      if (l <= 1) { setRunning(false); finish(); return duration; }
      return l - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [running, duration]);

  const log = useMutation({
    mutationFn: async (mins: number) => {
      const { error } = await supabase.from("study_sessions").insert({ user_id: uid, subject: subject || null, duration_min: mins });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["study"]}); qc.invalidateQueries({queryKey:["today"]}); toast.success("Session logged"); },
  });

  const start = () => { startedRef.current = Date.now(); setRunning(true); };
  const finish = () => {
    if (startedRef.current) {
      const m = Math.round((Date.now() - startedRef.current)/60000);
      if (m >= 1) log.mutate(m);
      startedRef.current = null;
    }
  };

  const sessions = useQuery({ queryKey:["study",uid], queryFn: async () => (await supabase.from("study_sessions").select("*").order("started_at",{ascending:false}).limit(20)).data ?? [] });
  const todayMin = (sessions.data ?? []).filter(s => new Date(s.started_at).toDateString() === new Date().toDateString()).reduce((a,s)=>a+s.duration_min,0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const togglePlay = (s: typeof SOUNDS[number]) => {
    if (!audioRef.current) audioRef.current = new Audio();
    if (playing === s.name) { audioRef.current.pause(); setPlaying(null); return; }
    audioRef.current.src = s.url; audioRef.current.loop = true; audioRef.current.play().catch(()=>{}); setPlaying(s.name);
  };

  const mm = Math.floor(left/60).toString().padStart(2,"0");
  const ss = (left%60).toString().padStart(2,"0");

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Study & <span className="gradient-text">focus</span></h1>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard className="p-6 text-center">
          <div className="font-display text-7xl font-bold gradient-text tabular-nums">{mm}:{ss}</div>
          <div className="mt-2 text-xs text-muted-foreground">Pomodoro · Today {todayMin}m</div>
          <input value={subject} onChange={(e)=>setSubject(e.target.value)} placeholder="Subject (optional)" className="mt-4 rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 w-full max-w-xs"/>
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            {[15,25,45,60].map(m=> <button key={m} onClick={()=>{setDuration(m*60); setLeft(m*60); setRunning(false);}} className={`px-3 py-1.5 text-xs rounded-full ${duration===m*60?"gradient-bg text-black":"glass"}`}>{m}m</button>)}
          </div>
          <div className="mt-4 flex justify-center gap-2">
            {!running ? <button onClick={start} className="gradient-bg text-black px-5 py-2.5 rounded-xl ring-glow inline-flex items-center gap-2"><Play className="size-4"/> Start</button>
              : <button onClick={()=>{setRunning(false); finish();}} className="glass px-5 py-2.5 rounded-xl inline-flex items-center gap-2"><Pause className="size-4"/> Pause</button>}
            <button onClick={()=>{setRunning(false); setLeft(duration); startedRef.current=null;}} className="glass px-4 py-2.5 rounded-xl"><Square className="size-4"/></button>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <h3 className="font-semibold mb-3">Focus sounds</h3>
          <div className="space-y-2">
            {SOUNDS.map(s => (
              <button key={s.name} onClick={()=>togglePlay(s)} className="w-full flex items-center justify-between glass rounded-xl p-3">
                <span>{s.name}</span>
                <span className="text-xs text-muted-foreground">{playing===s.name?"Playing…":"Play"}</span>
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <h3 className="font-semibold mb-3">Recent sessions</h3>
        <ul className="text-sm divide-y divide-white/5">
          {(sessions.data ?? []).map(s => (
            <li key={s.id} className="py-2 flex justify-between"><span>{s.subject ?? "—"} · {new Date(s.started_at).toLocaleString()}</span><span>{s.duration_min} min</span></li>
          ))}
          {(sessions.data ?? []).length === 0 && <li className="py-2 text-muted-foreground">No sessions yet.</li>}
        </ul>
      </GlassCard>
    </div>
  );
}