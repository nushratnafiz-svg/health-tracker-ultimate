import { createFileRoute, Link } from "@tanstack/react-router";
import { GlassCard } from "@/components/GlassCard";
import { Moon, Brain, Dumbbell, Sparkles, HeartHandshake, Car, BookOpen, Smile, Zap, Coffee, Eye, Wind, Stethoscope, Hospital, Headphones, Flame, Bike, Waves, TreePine, Music } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/modes")({
  head: () => ({ meta: [{ title: "Modes — Health Tracer" }] }),
  component: ModesPage,
});

const MODES = [
  { icon: Brain, title: "Focus", text: "Pomodoro + focus sounds.", to: "/study", color: "from-sky-400 to-emerald-400" },
  { icon: Wind, title: "Calm down", text: "Guided box breathing.", to: "/mind", color: "from-emerald-400 to-teal-400" },
  { icon: Moon, title: "Sleep", text: "Wind-down + sleep log.", to: "/sleep", color: "from-indigo-400 to-violet-400" },
  { icon: Sparkles, title: "Prayer", text: "Salah times + Tasbih.", to: "/islamic", color: "from-yellow-400 to-orange-400" },
  { icon: Dumbbell, title: "Workout", text: "Track GPS + heart rate.", to: "/sensors", color: "from-pink-400 to-red-400" },
  { icon: Car, title: "Commute", text: "GPS distance & speed.", to: "/sensors", color: "from-blue-400 to-cyan-400" },
  { icon: BookOpen, title: "Study", text: "Deep work timer.", to: "/study", color: "from-fuchsia-400 to-pink-400" },
  { icon: Smile, title: "Mood check", text: "Log how you feel.", to: "/mind", color: "from-amber-400 to-yellow-400" },
  { icon: HeartHandshake, title: "Mindful", text: "Gratitude journal.", to: "/mind", color: "from-rose-400 to-pink-400" },
  { icon: Zap, title: "Energy boost", text: "Quick stretches & tips.", to: "/insights", color: "from-lime-400 to-green-400" },
  { icon: Coffee, title: "Hydration", text: "Drink reminders.", to: "/dashboard", color: "from-sky-400 to-blue-400" },
  { icon: Eye, title: "Screen break", text: "20-20-20 rule timer.", to: "/mind", color: "from-violet-400 to-fuchsia-400" },
  { icon: Stethoscope, title: "Diagnose", text: "AI symptom checker.", to: "/diagnose", color: "from-emerald-400 to-teal-400" },
  { icon: Hospital, title: "Hospitals", text: "Find & call nearby.", to: "/hospitals", color: "from-teal-400 to-cyan-400" },
  { icon: Headphones, title: "Deep focus", text: "Brown & white noise.", to: "/study", color: "from-zinc-400 to-slate-400" },
  { icon: Flame, title: "HIIT", text: "Interval cardio timer.", to: "/sensors", color: "from-red-400 to-orange-400" },
  { icon: Bike, title: "Cycling", text: "GPS + cadence.", to: "/sensors", color: "from-green-400 to-emerald-400" },
  { icon: Waves, title: "Ocean sounds", text: "Calm wave loops.", to: "/mind", color: "from-blue-400 to-teal-400" },
  { icon: TreePine, title: "Forest", text: "Birds + nature.", to: "/mind", color: "from-green-400 to-lime-400" },
  { icon: Music, title: "Lo-fi", text: "Chill study beats.", to: "/study", color: "from-purple-400 to-pink-400" },
] as const;

function ModesPage() {
  const { t } = useI18n();
  return (
    <div className="space-y-6 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold">{t("pickMode")}</h1>
        <p className="text-sm text-muted-foreground mt-1">Square, easy to tap. One tap to jump into any mode.</p>
      </header>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {MODES.map((m) => {
          const I = m.icon;
          return (
            <Link key={m.title} to={m.to as any} className="square-mode group">
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-30 transition bg-gradient-to-br ${m.color}`} />
              <I className="size-7 relative" />
              <div className="mt-3 font-semibold relative">{m.title}</div>
              <div className="text-[11px] text-muted-foreground relative">{m.text}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}