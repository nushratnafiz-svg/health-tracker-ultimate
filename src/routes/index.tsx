import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, HeartPulse, Sparkles, Brain, Moon, Target, Apple, Activity, Bot, Phone, Shield, Smartphone } from "lucide-react";
import { Logo } from "@/components/Logo";
import logoUrl from "@/assets/logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Health Tracer Ultimate — AI Health, Fitness & Islamic Companion" },
      { name: "description", content: "AI-powered health, fitness, nutrition, sleep, prayer, study and wellness in one beautiful app. Works on phone, tablet, laptop." },
      { property: "og:title", content: "Health Tracer Ultimate" },
      { property: "og:description", content: "Your complete AI health & lifestyle companion." },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: HeartPulse, title: "Smart Health Tracking", text: "Steps, heart rate, SpO2, weight, BMI, body comp — daily, weekly, monthly reports." },
  { icon: Apple, title: "Smart Calories & Water", text: "Calorie calculator, macro split, meal log, AI food photo, water reminders." },
  { icon: Moon, title: "Sleep & Recovery", text: "Bedtime reminders, sleep score and trend analysis." },
  { icon: Sparkles, title: "Islamic Companion", text: "Prayer times, Azan, Qibla, Tasbih, Hijri calendar, Ramadan & fasting." },
  { icon: Brain, title: "Study & Focus", text: "Pomodoro, deep work, focus sounds, productivity analytics." },
  { icon: Bot, title: "AI Coach (24/7)", text: "Voice + text assistant for diet, fitness, mood, study and emergencies." },
  { icon: Target, title: "Goals · Habits · Streaks", text: "Custom goals, badges, XP, levels and weekly challenges." },
  { icon: Phone, title: "Emergency Ready", text: "SOS, medical profile, allergies, blood group, contacts." },
  { icon: Shield, title: "Private & Secure", text: "End-to-end account security, PIN lock and export your data anytime." },
];

function Landing() {
  return (
    <div className="dark min-h-screen text-foreground">
      <header className="px-6 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <Logo size={40} withText />
        <div className="flex items-center gap-2">
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground px-3 py-2">Sign in</Link>
          <Link to="/auth" search={{ mode: "signup" }} className="gradient-bg text-black text-sm font-semibold px-4 py-2 rounded-xl ring-glow">Get started</Link>
        </div>
      </header>

      <section className="relative px-6 pt-10 pb-24 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 glass rounded-full px-3 py-1 text-xs text-muted-foreground">
                <Activity className="size-3.5" /> AI Powered · Smarter You · Better Every Day
              </div>
              <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05]">
                Your entire health, <span className="gradient-text">in one app.</span>
              </h1>
              <p className="mt-5 text-lg text-muted-foreground max-w-xl">
                Track steps, calories, water, sleep, mood, prayers, study and more — with an AI coach that knows you. Beautifully designed, works on every screen.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/auth" search={{ mode: "signup" }} className="gradient-bg text-black font-semibold px-5 py-3 rounded-xl ring-glow inline-flex items-center gap-2">
                  Start free <ArrowRight className="size-4" />
                </Link>
                <Link to="/auth" className="glass font-medium px-5 py-3 rounded-xl">I have an account</Link>
              </div>
              <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Smartphone className="size-3.5" /> Install as app</span>
                <span>·</span><span>No credit card</span><span>·</span><span>EN · BN · AR · HI</span>
              </div>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="relative">
            <div className="absolute -inset-10 gradient-bg opacity-30 blur-3xl rounded-full" />
            <img src={logoUrl} alt="Health Tracer Ultimate" className="relative mx-auto w-[80%] max-w-md rounded-3xl ring-1 ring-white/10 shadow-2xl" />
          </motion.div>
        </div>
      </section>

      <section className="px-6 pb-24 max-w-7xl mx-auto">
        <h2 className="font-display text-3xl sm:text-4xl font-bold">Everything you need. <span className="gradient-text">Nothing you don't.</span></h2>
        <p className="text-muted-foreground mt-2 max-w-2xl">From fitness to focus to faith — 100+ features unified by an AI coach.</p>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => {
            const I = f.icon;
            return (
              <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }} className="glass rounded-2xl p-5">
                <div className="size-10 rounded-xl gradient-bg flex items-center justify-center text-black"><I className="size-5" /></div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{f.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="px-6 pb-24 max-w-5xl mx-auto text-center">
        <div className="glass rounded-3xl p-10">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Ready to become your <span className="gradient-text">healthiest self</span>?</h2>
          <p className="text-muted-foreground mt-3">Join Health Tracer Ultimate. It's free to start.</p>
          <Link to="/auth" search={{ mode: "signup" }} className="mt-6 inline-flex gradient-bg text-black font-semibold px-6 py-3 rounded-xl ring-glow items-center gap-2">
            Create your account <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="px-6 py-10 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Health Tracer Ultimate. AI Powered · Smarter You · Better Every Day.
      </footer>
    </div>
  );
}