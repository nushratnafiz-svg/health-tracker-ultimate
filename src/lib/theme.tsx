import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "dark" | "light";
export type Skin = "default" | "ocean" | "sunset" | "violet" | "mono" | "rose";
export type Density = "comfy" | "minimal";
export const SKINS: { id: Skin; label: string; swatch: string }[] = [
  { id: "default", label: "Emerald", swatch: "linear-gradient(135deg,#34d399,#22d3ee)" },
  { id: "ocean", label: "Ocean", swatch: "linear-gradient(135deg,#38bdf8,#6366f1)" },
  { id: "sunset", label: "Sunset", swatch: "linear-gradient(135deg,#fb923c,#ec4899)" },
  { id: "violet", label: "Violet", swatch: "linear-gradient(135deg,#a78bfa,#ec4899)" },
  { id: "rose", label: "Rose", swatch: "linear-gradient(135deg,#fb7185,#f472b6)" },
  { id: "mono", label: "Mono", swatch: "linear-gradient(135deg,#404040,#d4d4d4)" },
];

type Ctx = {
  theme: Theme; toggle: () => void; set: (t: Theme) => void;
  skin: Skin; setSkin: (s: Skin) => void;
  density: Density; setDensity: (d: Density) => void;
};
const Ctx = createContext<Ctx>({
  theme: "dark", toggle: () => {}, set: () => {},
  skin: "default", setSkin: () => {},
  density: "comfy", setDensity: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [skin, setSkin] = useState<Skin>("default");
  const [density, setDensity] = useState<Density>("comfy");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && (localStorage.getItem("ht-theme") as Theme)) || "dark";
    setTheme(saved);
    const sk = (typeof window !== "undefined" && (localStorage.getItem("ht-skin") as Skin)) || "default";
    setSkin(sk);
    const dn = (typeof window !== "undefined" && (localStorage.getItem("ht-density") as Density)) || "comfy";
    setDensity(dn);
  }, []);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem("ht-theme", theme); } catch {}
  }, [theme]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.skin = skin;
    try { localStorage.setItem("ht-skin", skin); } catch {}
  }, [skin]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.density = density;
    try { localStorage.setItem("ht-density", density); } catch {}
  }, [density]);
  return (
    <Ctx.Provider value={{
      theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")), set: setTheme,
      skin, setSkin, density, setDensity,
    }}>
      {children}
    </Ctx.Provider>
  );
}
export const useTheme = () => useContext(Ctx);