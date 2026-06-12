import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { supabase } from "@/integrations/supabase/client";
import { Newspaper, Heart, MessageCircle, Send, Trash2, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/articles")({
  head: () => ({ meta: [{ title: "Health Articles & Social — Health Tracer" }] }),
  component: ArticlesPage,
});

type Post = { id: string; author: string; text: string; ts: number; likes: number };

const NEWS: { title: string; src: string; url: string; cat: string }[] = [
  { title: "Dengue cases cross 30,000 this season in Bangladesh — DGHS", src: "DGHS", url: "https://www.dghs.gov.bd/", cat: "Outbreak" },
  { title: "WHO updates JN.1 COVID variant guidance", src: "WHO", url: "https://www.who.int/", cat: "Global" },
  { title: "Nipah virus: avoid raw date palm sap this winter", src: "IEDCR", url: "https://iedcr.gov.bd/", cat: "Advisory" },
  { title: "Heart-healthy eating during Ramadan", src: "BIRDEM", url: "https://birdem.org/", cat: "Nutrition" },
  { title: "Mental health: 5-minute breathing for anxiety", src: "Healthline", url: "https://healthline.com", cat: "Mind" },
  { title: "How to read a CBC report — explained", src: "Lab Aid", url: "#", cat: "Education" },
  { title: "Vitamin D deficiency rising among urban youth", src: "Square", url: "#", cat: "Nutrition" },
  { title: "Walking 7,000 steps a day cuts mortality by 30%", src: "Lancet", url: "https://thelancet.com", cat: "Fitness" },
];

function ArticlesPage() {
  const [tab, setTab] = useState<"news"|"feed">("news");
  const [posts, setPosts] = useState<Post[]>([]);
  const [text, setText] = useState("");
  const [me, setMe] = useState<string>("You");

  useEffect(() => {
    supabase.auth.getUser().then(({data})=>{ if (data.user) setMe(data.user.email?.split("@")[0] ?? "You"); });
    const raw = localStorage.getItem("ht-posts-v1");
    if (raw) try { setPosts(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => { localStorage.setItem("ht-posts-v1", JSON.stringify(posts)); }, [posts]);

  const post = () => {
    if (!text.trim()) return;
    setPosts(p => [{ id: crypto.randomUUID(), author: me, text: text.trim(), ts: Date.now(), likes: 0 }, ...p]);
    setText("");
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <header>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><Newspaper className="size-7 text-primary"/> <span className="gradient-text">Health Articles & Community</span></h1>
        <p className="text-sm text-muted-foreground mt-1">Latest health news + share your journey with the community.</p>
      </header>

      <div className="flex gap-1">
        {(["news","feed"] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} className={`square-btn px-4 ${tab===t?"gradient-bg text-black":"glass"}`}>{t==="news"?"News":"My feed"}</button>
        ))}
      </div>

      {tab === "news" && (
        <div className="grid sm:grid-cols-2 gap-3">
          {NEWS.map(n => (
            <a key={n.title} href={n.url} target="_blank" rel="noreferrer" className="block">
              <GlassCard className="p-4 hover:bg-white/5 transition">
                <span className="text-[10px] px-2 py-0.5 rounded bg-primary/15 text-primary">{n.cat}</span>
                <h3 className="font-semibold mt-2">{n.title}</h3>
                <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">{n.src} <ExternalLink className="size-3"/></div>
              </GlassCard>
            </a>
          ))}
        </div>
      )}

      {tab === "feed" && (
        <div className="space-y-3">
          <GlassCard className="p-3">
            <textarea value={text} onChange={(e)=>setText(e.target.value)} rows={3} placeholder="Share a health update, progress photo description, or question…" className="w-full bg-transparent text-sm outline-none resize-none"/>
            <div className="flex justify-end">
              <button onClick={post} className="square-btn gradient-bg text-black w-auto px-4 gap-1"><Send className="size-4"/>Post</button>
            </div>
          </GlassCard>
          {posts.length === 0 && <div className="text-sm text-muted-foreground text-center py-8">No posts yet. Share your first update!</div>}
          {posts.map(p => (
            <GlassCard key={p.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-full gradient-bg text-black font-bold flex items-center justify-center text-sm">{p.author[0]?.toUpperCase()}</div>
                  <div>
                    <div className="font-semibold text-sm">{p.author}</div>
                    <div className="text-[11px] text-muted-foreground">{new Date(p.ts).toLocaleString()}</div>
                  </div>
                </div>
                <button onClick={()=>setPosts(ps=>ps.filter(x=>x.id!==p.id))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4"/></button>
              </div>
              <p className="text-sm whitespace-pre-wrap">{p.text}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <button onClick={()=>setPosts(ps=>ps.map(x=>x.id===p.id?{...x,likes:x.likes+1}:x))} className="flex items-center gap-1 hover:text-primary"><Heart className="size-3.5"/>{p.likes}</button>
                <span className="flex items-center gap-1"><MessageCircle className="size-3.5"/>Comment</span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}