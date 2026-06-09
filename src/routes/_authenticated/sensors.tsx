import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Activity, MapPin, Mic, Battery, Wifi, Bluetooth, Compass, Mountain, Sun, Gauge } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/sensors")({
  head: () => ({ meta: [{ title: "Sensors — Health Tracer" }] }),
  ssr: false,
  component: SensorsPage,
});

function SensorsPage() {
  const { user } = useAuth();
  const uid = user!.id;

  return (
    <div className="space-y-6 max-w-6xl">
      <header>
        <h1 className="font-display text-3xl font-bold">Phone <span className="gradient-text">sensors</span></h1>
        <p className="text-sm text-muted-foreground mt-1">Live data from your device — GPS, altitude, motion, microphone, battery, network and Bluetooth heart-rate watches.</p>
      </header>
      <div className="grid md:grid-cols-2 gap-4">
        <GpsCard uid={uid} />
        <StepCounterCard uid={uid} />
        <MicNoiseCard />
        <CompassCard />
        <AmbientLightCard />
        <BatteryCard />
        <NetworkCard />
        <BluetoothHrCard uid={uid} />
      </div>
    </div>
  );
}

/* ---------------- GPS + altitude ---------------- */
function GpsCard({ uid }: { uid: string }) {
  const [pos, setPos] = useState<GeolocationPosition | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const watchRef = useRef<number | null>(null);
  const [tracking, setTracking] = useState(false);
  const [distance, setDistance] = useState(0);
  const lastRef = useRef<{ lat: number; lon: number } | null>(null);

  const start = () => {
    if (!navigator.geolocation) return setErr("Geolocation not supported");
    setTracking(true);
    watchRef.current = navigator.geolocation.watchPosition(
      (p) => {
        setPos(p);
        if (lastRef.current) {
          const d = haversine(lastRef.current.lat, lastRef.current.lon, p.coords.latitude, p.coords.longitude);
          if (d > 2 && d < 100) setDistance((x) => x + d);
        }
        lastRef.current = { lat: p.coords.latitude, lon: p.coords.longitude };
      },
      (e) => setErr(e.message),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );
  };
  const stop = async () => {
    if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
    setTracking(false);
    if (distance > 0) {
      await supabase.from("health_logs").insert({ user_id: uid, type: "distance", value: Math.round(distance), unit: "m" });
      toast.success(`Saved ${Math.round(distance)} m`);
      setDistance(0);
    }
  };
  useEffect(() => () => { if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current); }, []);

  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={MapPin} title="GPS & altitude" />
      {err && <p className="text-xs text-destructive">{err}</p>}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <Stat label="Lat" value={pos ? pos.coords.latitude.toFixed(5) : "—"} />
        <Stat label="Lon" value={pos ? pos.coords.longitude.toFixed(5) : "—"} />
        <Stat label="Altitude" value={pos?.coords.altitude != null ? `${pos.coords.altitude.toFixed(0)} m` : "—"} icon={Mountain} />
        <Stat label="Speed" value={pos?.coords.speed != null ? `${(pos.coords.speed * 3.6).toFixed(1)} km/h` : "—"} />
        <Stat label="Accuracy" value={pos ? `±${pos.coords.accuracy.toFixed(0)} m` : "—"} />
        <Stat label="Heading" value={pos?.coords.heading != null ? `${pos.coords.heading.toFixed(0)}°` : "—"} />
      </div>
      <div className="flex items-center gap-2 pt-1">
        <span className="text-xs text-muted-foreground">Walk distance:</span>
        <span className="text-sm font-mono">{distance.toFixed(0)} m</span>
      </div>
      <button onClick={tracking ? stop : start} className={`square-btn ${tracking ? "bg-destructive/80 text-white" : "gradient-bg text-black"}`}>
        {tracking ? "Stop & save" : "Start GPS tracking"}
      </button>
    </GlassCard>
  );
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/* ---------------- Accelerometer step counter ---------------- */
function StepCounterCard({ uid }: { uid: string }) {
  const [steps, setSteps] = useState(0);
  const [running, setRunning] = useState(false);
  const [perm, setPerm] = useState<string | null>(null);
  const lastPeakRef = useRef(0);
  const lastMagRef = useRef(0);

  const handler = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a) return;
    const mag = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2);
    const now = Date.now();
    // simple peak detection
    if (mag > 12 && lastMagRef.current <= 12 && now - lastPeakRef.current > 300) {
      lastPeakRef.current = now;
      setSteps((s) => s + 1);
    }
    lastMagRef.current = mag;
  };

  const start = async () => {
    const anyMotion: any = (window as any).DeviceMotionEvent;
    if (anyMotion?.requestPermission) {
      try {
        const r = await anyMotion.requestPermission();
        setPerm(r);
        if (r !== "granted") return toast.error("Motion permission denied");
      } catch (e: any) { return toast.error(e.message); }
    }
    window.addEventListener("devicemotion", handler);
    setRunning(true);
  };
  const stop = async () => {
    window.removeEventListener("devicemotion", handler);
    setRunning(false);
    if (steps > 0) {
      await supabase.from("health_logs").insert({ user_id: uid, type: "steps", value: steps });
      toast.success(`Saved ${steps} steps`);
      setSteps(0);
    }
  };
  useEffect(() => () => window.removeEventListener("devicemotion", handler), []);

  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Activity} title="Step counter (motion)" />
      <p className="text-xs text-muted-foreground">Uses your phone's accelerometer. Carry the phone while walking.</p>
      <div className="text-center">
        <div className="font-display text-5xl font-bold gradient-text">{steps}</div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">live steps</div>
      </div>
      <button onClick={running ? stop : start} className={`square-btn ${running ? "bg-destructive/80 text-white" : "gradient-bg text-black"}`}>
        {running ? "Stop & save" : "Start counting"}
      </button>
      {perm && <p className="text-[10px] text-muted-foreground text-center">permission: {perm}</p>}
    </GlassCard>
  );
}

/* ---------------- Mic noise detection ---------------- */
function MicNoiseCard() {
  const [db, setDb] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      ctxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      const loop = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        const decibels = 20 * Math.log10(rms || 1e-6) + 100; // shifted approx dB SPL
        setDb(Math.max(0, Math.min(140, decibels)));
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
      setRunning(true);
    } catch (e: any) { toast.error(e.message); }
  };
  const stop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    ctxRef.current?.close();
    setRunning(false);
  };
  useEffect(() => stop, []);

  const level = db ?? 0;
  const label = level < 40 ? "Quiet" : level < 60 ? "Calm" : level < 75 ? "Moderate" : level < 90 ? "Loud" : "Harmful";

  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Mic} title="Microphone · noise meter" />
      <p className="text-xs text-muted-foreground">Detects ambient sound level in approx. dB. Audio never leaves your device.</p>
      <div className="text-center">
        <div className="font-display text-5xl font-bold gradient-text">{db ? db.toFixed(0) : "—"}<span className="text-base text-muted-foreground ml-1">dB</span></div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full gradient-bg transition-all" style={{ width: `${Math.min(100, (level / 100) * 100)}%` }} />
      </div>
      <button onClick={running ? stop : start} className={`square-btn ${running ? "bg-destructive/80 text-white" : "gradient-bg text-black"}`}>
        {running ? "Stop" : "Start listening"}
      </button>
    </GlassCard>
  );
}

/* ---------------- Compass ---------------- */
function CompassCard() {
  const [heading, setHeading] = useState<number | null>(null);
  const [on, setOn] = useState(false);

  const handler = (e: DeviceOrientationEvent) => {
    const h = (e as any).webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : null);
    if (h != null) setHeading(h);
  };
  const start = async () => {
    const anyOri: any = (window as any).DeviceOrientationEvent;
    if (anyOri?.requestPermission) {
      try { const r = await anyOri.requestPermission(); if (r !== "granted") return toast.error("Permission denied"); } catch {}
    }
    window.addEventListener("deviceorientation", handler, true);
    setOn(true);
  };
  const stop = () => { window.removeEventListener("deviceorientation", handler, true); setOn(false); };
  useEffect(() => stop, []);

  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Compass} title="Compass" />
      <div className="text-center">
        <div className="relative mx-auto size-32 rounded-full glass flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-white/10" />
          <div className="absolute size-1 top-2 left-1/2 -translate-x-1/2 bg-accent rounded-full" />
          <div className="font-display text-2xl font-bold transition-transform" style={{ transform: heading != null ? `rotate(${-heading}deg)` : undefined }}>N</div>
        </div>
        <div className="mt-2 text-sm font-mono">{heading != null ? `${heading.toFixed(0)}°` : "—"}</div>
      </div>
      <button onClick={on ? stop : start} className={`square-btn ${on ? "bg-destructive/80 text-white" : "gradient-bg text-black"}`}>{on ? "Stop" : "Start compass"}</button>
    </GlassCard>
  );
}

/* ---------------- Ambient light ---------------- */
function AmbientLightCard() {
  const [lux, setLux] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const sensorRef = useRef<any>(null);

  const start = async () => {
    const AL = (window as any).AmbientLightSensor;
    if (!AL) return setErr("Ambient Light Sensor not supported in this browser");
    try {
      const s = new AL({ frequency: 1 });
      s.addEventListener("reading", () => setLux(s.illuminance));
      s.addEventListener("error", (e: any) => setErr(e.error?.message ?? "sensor error"));
      s.start();
      sensorRef.current = s;
      setOn(true);
    } catch (e: any) { setErr(e.message); }
  };
  const stop = () => { sensorRef.current?.stop?.(); setOn(false); };

  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Sun} title="Ambient light" />
      {err && <p className="text-xs text-destructive">{err}</p>}
      <div className="text-center">
        <div className="font-display text-4xl font-bold gradient-text">{lux != null ? lux.toFixed(0) : "—"}<span className="text-sm text-muted-foreground ml-1">lux</span></div>
      </div>
      <button onClick={on ? stop : start} className={`square-btn ${on ? "bg-destructive/80 text-white" : "gradient-bg text-black"}`}>{on ? "Stop" : "Read light"}</button>
    </GlassCard>
  );
}

/* ---------------- Battery ---------------- */
function BatteryCard() {
  const [info, setInfo] = useState<{ level: number; charging: boolean } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    const bat = (navigator as any).getBattery?.();
    if (!bat) { setErr("Battery API not supported"); return; }
    bat.then((b: any) => {
      const update = () => setInfo({ level: b.level, charging: b.charging });
      update();
      b.addEventListener("levelchange", update);
      b.addEventListener("chargingchange", update);
    });
  }, []);
  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Battery} title="Battery" />
      {err && <p className="text-xs text-destructive">{err}</p>}
      <div className="text-center">
        <div className="font-display text-4xl font-bold gradient-text">{info ? `${Math.round(info.level * 100)}%` : "—"}</div>
        <div className="text-xs text-muted-foreground">{info ? (info.charging ? "Charging" : "On battery") : ""}</div>
      </div>
    </GlassCard>
  );
}

/* ---------------- Network ---------------- */
function NetworkCard() {
  const [info, setInfo] = useState<any>(null);
  useEffect(() => {
    const c = (navigator as any).connection;
    if (!c) return;
    const update = () => setInfo({ type: c.effectiveType, downlink: c.downlink, rtt: c.rtt, saveData: c.saveData });
    update();
    c.addEventListener?.("change", update);
    return () => c.removeEventListener?.("change", update);
  }, []);
  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Wifi} title="Network" />
      <div className="grid grid-cols-2 gap-2 text-sm">
        <Stat label="Type" value={info?.type ?? "—"} />
        <Stat label="Downlink" value={info?.downlink ? `${info.downlink} Mbps` : "—"} />
        <Stat label="RTT" value={info?.rtt ? `${info.rtt} ms` : "—"} />
        <Stat label="Data saver" value={info?.saveData ? "on" : "off"} />
        <Stat label="Online" value={typeof navigator !== "undefined" ? (navigator.onLine ? "yes" : "no") : "—"} />
      </div>
    </GlassCard>
  );
}

/* ---------------- Bluetooth heart-rate (smartwatch) ---------------- */
function BluetoothHrCard({ uid }: { uid: string }) {
  const [bpm, setBpm] = useState<number | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const connect = async () => {
    const nav: any = navigator;
    if (!nav.bluetooth) return setErr("Web Bluetooth not supported. Use Chrome/Edge on Android or desktop.");
    try {
      const device = await nav.bluetooth.requestDevice({
        filters: [{ services: ["heart_rate"] }],
        optionalServices: ["battery_service"],
      });
      setName(device.name ?? "Watch");
      const server = await device.gatt.connect();
      const svc = await server.getPrimaryService("heart_rate");
      const ch = await svc.getCharacteristic("heart_rate_measurement");
      await ch.startNotifications();
      ch.addEventListener("characteristicvaluechanged", async (e: any) => {
        const v: DataView = e.target.value;
        const flags = v.getUint8(0);
        const hr = flags & 0x1 ? v.getUint16(1, true) : v.getUint8(1);
        setBpm(hr);
        await supabase.from("health_logs").insert({ user_id: uid, type: "heart_rate", value: hr, unit: "bpm" });
      });
    } catch (e: any) { setErr(e.message); }
  };

  return (
    <GlassCard className="p-5 space-y-3">
      <Header icon={Bluetooth} title="Connect smartwatch (BLE)" />
      <p className="text-xs text-muted-foreground">Pairs with Bluetooth heart-rate monitors and watches that expose the standard HR service.</p>
      {err && <p className="text-xs text-destructive">{err}</p>}
      <div className="text-center">
        <div className="font-display text-5xl font-bold gradient-text">{bpm ?? "—"}<span className="text-sm text-muted-foreground ml-1">bpm</span></div>
        {name && <div className="text-xs text-muted-foreground mt-1">Paired: {name}</div>}
      </div>
      <button onClick={connect} className="square-btn gradient-bg text-black">Pair device</button>
    </GlassCard>
  );
}

/* ---------------- shared bits ---------------- */
function Header({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="size-9 rounded-lg gradient-bg flex items-center justify-center text-black"><Icon className="size-4" /></div>
      <h3 className="font-display font-semibold">{title}</h3>
    </div>
  );
}
function Stat({ label, value, icon: Icon }: { label: string; value: any; icon?: any }) {
  return (
    <div className="rounded-lg bg-white/5 px-3 py-2">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1">{Icon && <Icon className="size-3" />}{label}</div>
      <div className="text-sm font-mono mt-0.5">{value}</div>
    </div>
  );
}