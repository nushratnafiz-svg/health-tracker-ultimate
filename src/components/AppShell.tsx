import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, HeartPulse, Apple, Moon, Sparkles, Brain, Target,
  CalendarDays, TrendingUp, Phone, Settings as SettingsIcon, LogOut, Menu, X, Gamepad2,
  Radio, Layers, Sun, MoonStar,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { AICoach } from "./AICoach";
import { useTheme } from "@/lib/theme";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/modes", label: "Modes", icon: Layers },
  { to: "/sensors", label: "Sensors", icon: Radio },
  { to: "/health", label: "Health", icon: HeartPulse },
  { to: "/nutrition", label: "Nutrition", icon: Apple },
  { to: "/sleep", label: "Sleep", icon: Moon },
  { to: "/islamic", label: "Islamic", icon: Sparkles },
  { to: "/study", label: "Study", icon: Brain },
  { to: "/mind", label: "Mind", icon: Gamepad2 },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/insights", label: "Insights", icon: TrendingUp },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/emergency", label: "Emergency", icon: Phone },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();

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
            <button onClick={toggle} aria-label="Toggle theme" className="size-9 rounded-lg glass flex items-center justify-center hover:bg-white/5">
              {theme === "dark" ? <Sun className="size-4" /> : <MoonStar className="size-4" />}
            </button>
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
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <button onClick={signOut} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5">
            <LogOut className="size-4" /> Sign out
          </button>
        </aside>

        <div className="lg:hidden fixed top-0 inset-x-0 z-40 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <Link to="/dashboard"><Logo size={32} withText /></Link>
          <div className="flex items-center gap-2">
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
            <nav className="p-4 grid grid-cols-3 gap-2">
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
                    <span className="text-[11px]">{n.label}</span>
                  </Link>
                );
              })}
              <button onClick={signOut} className="aspect-square glass rounded-2xl flex flex-col items-center justify-center text-destructive gap-1">
                <LogOut className="size-4" /> Sign out
              </button>
            </nav>
          </div>
        )}

        <main className="flex-1 min-w-0 px-4 lg:px-8 pt-20 lg:pt-8 pb-24">
          {children}
        </main>
      </div>
      <AICoach />
    </div>
  );
}