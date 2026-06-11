import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type BT = {
  gpsOn: boolean;
  stepsOn: boolean;
  distance: number;
  steps: number;
  lastPos: { lat: number; lon: number; alt: number | null; speed: number | null } | null;
  toggleGps: () => void;
  toggleSteps: () => void;
  saveAndReset: () => Promise<void>;
};

const Ctx = createContext<BT>({} as BT);
const KEY = "ht-bg-tracker-v1";

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function BackgroundTrackerProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [gpsOn, setGpsOn] = useState(false);
  const [stepsOn, setStepsOn] = useState(false);
  const [distance, setDistance] = useState(0);
  const [steps, setSteps] = useState(0);
  const [lastPos, setLastPos] = useState<BT["lastPos"]>(null);
  const watchRef = useRef<number | null>(null);
  const lastRef = useRef<{ lat: number; lon: number } | null>(null);
  const lastPeakRef = useRef(0);
  const lastMagRef = useRef(0);

  // hydrate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        setDistance(s.distance ?? 0); setSteps(s.steps ?? 0);
        if (s.gpsOn) setGpsOn(true);
        if (s.stepsOn) setStepsOn(true);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ gpsOn, stepsOn, distance, steps })); } catch {}
  }, [gpsOn, stepsOn, distance, steps]);

  // GPS watch
  useEffect(() => {
    if (!gpsOn) {
      if (watchRef.current != null) { navigator.geolocation.clearWatch(watchRef.current); watchRef.current = null; }
      return;
    }
    if (!navigator.geolocation) { toast.error("Geolocation not supported"); setGpsOn(false); return; }
    watchRef.current = navigator.geolocation.watchPosition(
      (p) => {
        setLastPos({ lat: p.coords.latitude, lon: p.coords.longitude, alt: p.coords.altitude, speed: p.coords.speed });
        if (lastRef.current) {
          const d = haversine(lastRef.current.lat, lastRef.current.lon, p.coords.latitude, p.coords.longitude);
          if (d > 2 && d < 100) setDistance(x => x + d);
        }
        lastRef.current = { lat: p.coords.latitude, lon: p.coords.longitude };
      },
      (e) => toast.error(`GPS: ${e.message}`),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );
    return () => { if (watchRef.current != null) { navigator.geolocation.clearWatch(watchRef.current); watchRef.current = null; } };
  }, [gpsOn]);

  // Motion step counter
  useEffect(() => {
    if (!stepsOn) return;
    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2);
      const now = Date.now();
      if (mag > 12 && lastMagRef.current <= 12 && now - lastPeakRef.current > 300) {
        lastPeakRef.current = now;
        setSteps(s => s + 1);
      }
      lastMagRef.current = mag;
    };
    (async () => {
      const anyMotion: any = (window as any).DeviceMotionEvent;
      if (anyMotion?.requestPermission) {
        try { const r = await anyMotion.requestPermission(); if (r !== "granted") { toast.error("Motion permission denied"); setStepsOn(false); return; } } catch {}
      }
      window.addEventListener("devicemotion", handler);
    })();
    return () => window.removeEventListener("devicemotion", handler);
  }, [stepsOn]);

  const saveAndReset = async () => {
    if (distance > 0) await supabase.from("health_logs").insert({ user_id: userId, type: "distance", value: Math.round(distance), unit: "m" });
    if (steps > 0) await supabase.from("health_logs").insert({ user_id: userId, type: "steps", value: steps });
    setDistance(0); setSteps(0);
    toast.success("Saved background activity");
  };

  return (
    <Ctx.Provider value={{ gpsOn, stepsOn, distance, steps, lastPos, toggleGps: () => setGpsOn(v => !v), toggleSteps: () => setStepsOn(v => !v), saveAndReset }}>
      {children}
    </Ctx.Provider>
  );
}

export const useBackgroundTracker = () => useContext(Ctx);