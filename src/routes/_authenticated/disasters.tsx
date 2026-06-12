import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { AlertTriangle, CloudRain, Waves, Wind, Flame, Activity, MapPin, Bell, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/_authenticated/disasters")({
  head: () => ({ meta: [{ title: "Natural Disasters — Health Tracer" }] }),
  component: DisastersPage,
});

type Quake = { mag: number; place: string; time: number; url: string; lat: number; lng: number; };

function DisastersPage() {
  const [quakes, setQuakes] = useState<Quake[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [coords, setCoords] = useState<{lat:number;lng:number}>({lat:23.81, lng:90.41});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setLoading(true); setErr(null);
    try {
      const q = await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson").then(r=>r.json());
      setQuakes((q.features || []).slice(0,30).map((f:any)=>({
        mag: f.properties.mag, place: f.properties.place, time: f.properties.time, url: f.properties.url,
        lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1],
      })));
      const w = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&current=temperature_2m,precipitation,wind_speed_10m,weather_code&daily=precipitation_sum,wind_speed_10m_max,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`).then(r=>r.json());
      setWeather(w);
    } catch (e:any) { setErr(e.message); }
    setLoading(false);
  };

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(p => setCoords({lat:p.coords.latitude,lng:p.coords.longitude}), ()=>{}, {timeout:5000});
    }
  }, []);
  useEffect(() => { load(); }, [coords.lat, coords.lng]);

  const notify = (title: string, body: string) => {
    if (typeof Notification === "undefined") return;
    if (Notification.permission === "granted") new Notification(title, { body });
    else Notification.requestPermission().then(p => { if (p === "granted") new Notification(title, { body }); });
  };

  const floodRisk = weather?.daily?.precipitation_sum?.[0] ?? 0;
  const stormRisk = weather?.daily?.wind_speed_10m_max?.[0] ?? 0;

  return (
    <div className="space-y-5 max-w-6xl">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-2"><AlertTriangle className="size-7 text-destructive"/> <span className="gradient-text">Natural Disasters</span></h1>
          <p className="text-sm text-muted-foreground mt-1">Live earthquake, flood, storm & weather alerts near you.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={()=>notify("Alerts on","You'll get push alerts for new warnings.")} className="square-btn glass gap-1 w-auto px-3"><Bell className="size-4"/>Enable alerts</button>
          <button onClick={load} className="square-btn gradient-bg text-black gap-1 w-auto px-3"><RefreshCw className={`size-4 ${loading?"animate-spin":""}`}/>Refresh</button>
        </div>
      </header>

      <div className="grid sm:grid-cols-4 gap-3">
        <GlassCard className="p-4">
          <div className="text-xs text-muted-foreground flex items-center gap-1"><CloudRain className="size-3"/>Flood risk (24h rain)</div>
          <div className="text-2xl font-bold mt-1">{floodRisk.toFixed(1)} mm</div>
          <div className={`text-xs mt-1 ${floodRisk>30?"text-destructive":floodRisk>10?"text-amber-400":"text-emerald-400"}`}>{floodRisk>30?"High":floodRisk>10?"Moderate":"Low"} probability</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-muted-foreground flex items-center gap-1"><Wind className="size-3"/>Storm / cyclone</div>
          <div className="text-2xl font-bold mt-1">{stormRisk.toFixed(0)} km/h</div>
          <div className={`text-xs mt-1 ${stormRisk>60?"text-destructive":stormRisk>35?"text-amber-400":"text-emerald-400"}`}>{stormRisk>60?"Severe":stormRisk>35?"Moderate":"Calm"}</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-muted-foreground flex items-center gap-1"><Activity className="size-3"/>Earthquakes (7d)</div>
          <div className="text-2xl font-bold mt-1">{quakes.length}</div>
          <div className="text-xs text-muted-foreground">Significant events</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3"/>Your location</div>
          <div className="text-sm font-mono mt-1">{coords.lat.toFixed(2)}, {coords.lng.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground">{weather?.current?.temperature_2m ?? "—"}°C now</div>
        </GlassCard>
      </div>

      <GlassCard className="p-4">
        <h2 className="font-semibold mb-2 flex items-center gap-2"><Waves className="size-4 text-primary"/>7-day water & weather forecast</h2>
        {weather?.daily ? (
          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {weather.daily.time.map((d:string,i:number)=>(
              <div key={d} className="rounded-lg bg-white/5 p-2">
                <div className="font-semibold">{new Date(d).toLocaleDateString(undefined,{weekday:"short"})}</div>
                <div className="text-primary">{weather.daily.precipitation_sum[i].toFixed(0)}mm</div>
                <div>{weather.daily.temperature_2m_max[i].toFixed(0)}° / {weather.daily.temperature_2m_min[i].toFixed(0)}°</div>
                <div className="text-muted-foreground">{weather.daily.wind_speed_10m_max[i].toFixed(0)} km/h</div>
              </div>
            ))}
          </div>
        ) : <div className="text-sm text-muted-foreground">Loading forecast…</div>}
      </GlassCard>

      <GlassCard className="p-4">
        <h2 className="font-semibold mb-2 flex items-center gap-2"><Activity className="size-4 text-destructive"/>Live significant earthquakes (USGS)</h2>
        {err && <div className="text-xs text-destructive">{err}</div>}
        <ul className="space-y-1 max-h-80 overflow-y-auto">
          {quakes.map(q => (
            <li key={q.url} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/5">
              <div>
                <div className="font-semibold">M{q.mag?.toFixed(1)} — {q.place}</div>
                <div className="text-muted-foreground">{new Date(q.time).toLocaleString()}</div>
              </div>
              <a href={q.url} target="_blank" rel="noreferrer" className="text-primary underline">Details</a>
            </li>
          ))}
          {quakes.length === 0 && !loading && <li className="text-xs text-muted-foreground">No significant earthquakes this week.</li>}
        </ul>
      </GlassCard>

      <GlassCard className="p-4 bg-destructive/10 border-destructive/40">
        <h3 className="font-semibold flex items-center gap-2"><Flame className="size-4 text-destructive"/>Emergency hotlines (BD)</h3>
        <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <a href="tel:999" className="square-btn gradient-bg text-black">999 National</a>
          <a href="tel:1090" className="square-btn glass">1090 Cyclone</a>
          <a href="tel:10941" className="square-btn glass">10941 Flood</a>
          <a href="tel:+8801605203987" className="square-btn glass">Helpline</a>
        </div>
      </GlassCard>
    </div>
  );
}