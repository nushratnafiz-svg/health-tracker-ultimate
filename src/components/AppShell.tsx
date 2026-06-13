import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, HeartPulse, Apple, Moon, Sparkles, Brain, Target,
  CalendarDays, TrendingUp, Phone, Settings as SettingsIcon, LogOut, Menu, X, Gamepad2,
  Radio, Layers, Sun, MoonStar, Hospital, Stethoscope, Languages, Pill,
  TestTube, AlertTriangle, Bug, Newspaper, MessageCircle, Users, Store,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { AICoach } from "./AICoach";
import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";
import { useBackgroundTracker } from "@/lib/background-tracker";
import { MapPin, Footprints, Save } from "lucide-react";

const NAV = [
  { to: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { to: "/modes", key: "modes", icon: Layers },
  { to: "/diagnose", key: "diagnose", icon: Stethoscope },
  { to: "/hospitals", key: "hospitals", icon: Hospital },
  { to: "/caretakers", key: "caretakers", icon: Users },
  { to: "/diagnostics", key: "diagnostics", icon: TestTube },
  { to: "/disasters", key: "disasters", icon: AlertTriangle },
  { to: "/virus", key: "virus", icon: Bug },
  { to: "/articles", key: "articles", icon: Newspaper },
  { to: "/medicines", key: "medicines", icon: Pill },
  { to: "/pharmacies", key: "pharmacies", icon: Store },
  { to: "/sensors", key: "sensors", icon: Radio },
  { to: "/health", key: "health", icon: HeartPulse },
  { to: "/nutrition", key: "nutrition", icon: Apple },
  { to: "/sleep", key: "sleep", icon: Moon },
  { to: "/islamic", key: "religion", icon: Sparkles },
  { to: "/study", key: "study", icon: Brain },
  { to: "/mind", key: "mind", icon: Gamepad2 },
  { to: "/goals", key: "goals", icon: Target },
  { to: "/insights", key: "insights", icon: TrendingUp },
  { to: "/calendar", key: "calendar", icon: CalendarDays },
  { to: "/emergency", key: "emergency", icon: Phone },
  { to: "/settings", key: "settings", icon: SettingsIcon },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { lang, t, toggle: toggleLang } = useI18n();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen text-foreground">
      <div className="flex">
        <aside className="hidden lg:flex w-64 shrink-0 flex-col gap-2 p-4 border-r border-white/5 sticky top-0 h-screen">
          <div className="flex items-center justify-between px-2 py-2">
            <Link to="/dashboard"><Logo size={36} withText /></Link>
            <div className="flex items-center gap-1">
              <button onClick={toggleLang} aria-label="Toggle language" title={t("language")} className="h-9 px-2 rounded-lg glass flex items-center gap-1 hover:bg-white/5 text-xs font-semibold">
                <Languages className="size-3.5"/>{lang === "en" ? "বাং" : "EN"}
              </button>
              <button onClick={toggle} aria-label="Toggle theme" className="size-9 rounded-lg glass flex items-center justify-center hover:bg-white/5">
                {theme === "dark" ? <Sun className="size-4" /> : <MoonStar className="size-4" />}
              </button>
            </div>
          </div>
          <nav className="mt-4 flex-1 space-y-1">
            {NAV.map((n) => {
              const Icon = n.icon;
              const active = loc.pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all",
                    active ? "glass text-foreground ring-glow" : "text-muted-foreground hover:text-foreground hover:bg-white/5",
                  )}
                >
                  <Icon className="size-4" />
                  {t(n.key as any)}
                </Link>
              );
            })}
          </nav>
          <button onClick={signOut} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5">
            <LogOut className="size-4" /> {t("signOut")}
          </button>
        </aside>

        <div className="lg:hidden fixed top-0 inset-x-0 z-40 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <Link to="/dashboard"><Logo size={32} withText /></Link>
          <div className="flex items-center gap-2">
            <button onClick={toggleLang} aria-label="Toggle language" className="h-9 px-2 rounded-lg glass flex items-center gap-1 hover:bg-white/5 text-xs font-semibold">
              <Languages className="size-3.5"/>{lang === "en" ? "বাং" : "EN"}
            </button>
            <button onClick={toggle} aria-label="Toggle theme" className="p-2 rounded-lg hover:bg-white/5">
              {theme === "dark" ? <Sun className="size-5" /> : <MoonStar className="size-5" />}
            </button>
            <button onClick={() => setOpen((v) => !v)} aria-label="Menu" className="p-2 rounded-lg hover:bg-white/5">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="lg:hidden fixed inset-0 z-30 pt-16 bg-background/95 backdrop-blur-xl">
            <nav className="p-4 grid grid-cols-3 gap-2 overflow-y-auto max-h-[calc(100vh-4rem)]">
              {NAV.map((n) => {
                const Icon = n.icon;
                const active = loc.pathname.startsWith(n.to);
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "aspect-square glass rounded-2xl flex flex-col items-center justify-center text-center gap-1 p-2",
                      active ? "ring-glow" : "",
                    )}
                  >
                    <Icon className="size-5" />
                    <span className="text-[11px]">{t(n.key as any)}</span>
                  </Link>
                );
              })}
              <button onClick={signOut} className="aspect-square glass rounded-2xl flex flex-col items-center justify-center text-destructive gap-1">
                <LogOut className="size-4" /> {t("signOut")}
              </button>
            </nav>
          </div>
        )}

        <main className="flex-1 min-w-0 px-4 lg:px-8 pt-20 lg:pt-8 pb-24">
          {children}
        </main>
      </div>
      <AICoach />
      <BackgroundTrackerPill />
      <HelplineButton />
    </div>
  );
}

function HelplineButton() {
  const [open, setOpen] = useState(false);
  const num = "+8801605203987";
  return (
    <>
      <button onClick={()=>setOpen(true)} title="Helpline" className="fixed bottom-4 left-4 z-30 size-14 rounded-2xl gradient-bg text-black shadow-lg flex items-center justify-center hover:scale-105 transition">
        <Phone className="size-6"/>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={()=>setOpen(false)}>
          <div className="glass rounded-2xl p-5 max-w-sm w-full" onClick={(e)=>e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-1">24/7 Helpline</h3>
            <p className="text-sm text-muted-foreground mb-3">Call or message us anytime for health support.</p>
            <div className="text-2xl font-mono text-primary mb-4">01605-203987</div>
            <div className="grid grid-cols-3 gap-2">
              <a href={`tel:${num}`} className="square-btn gradient-bg text-black gap-1"><Phone className="size-4"/>Call</a>
              <a href={`sms:${num}`} className="square-btn glass gap-1"><MessageCircle className="size-4"/>SMS</a>
              <a href={`https://wa.me/${num.replace(/\D/g,"")}`} target="_blank" rel="noreferrer" className="square-btn glass gap-1 bg-emerald-500/20"><MessageCircle className="size-4"/>WhatsApp</a>
            </div>
            <button onClick={()=>setOpen(false)} className="mt-3 w-full text-xs text-muted-foreground">Close</button>
          </div>
        </div>
      )}
    </>
  );
}

function BackgroundTrackerPill() {
  const { gpsOn, stepsOn, distance, steps, toggleGps, toggleSteps, saveAndReset } = useBackgroundTracker();
  return (
    <div className="fixed bottom-4 right-4 z-30 glass rounded-2xl px-3 py-2 flex items-center gap-2 text-xs">
      <button onClick={toggleGps} title="Background GPS" className={`size-8 rounded-lg flex items-center justify-center ${gpsOn ? "gradient-bg text-black" : "bg-white/5"}`}><MapPin className="size-4"/></button>
      <button onClick={toggleSteps} title="Background steps" className={`size-8 rounded-lg flex items-center justify-center ${stepsOn ? "gradient-bg text-black" : "bg-white/5"}`}><Footprints className="size-4"/></button>
      <div className="font-mono leading-tight">
        <div>{Math.round(distance)}m</div>
        <div>{steps} st</div>
      </div>
      {(distance > 0 || steps > 0) && (
        <button onClick={saveAndReset} title="Save" className="size-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center"><Save className="size-4"/></button>
      )}
    </div>
  );
}