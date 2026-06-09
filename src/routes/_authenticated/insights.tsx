import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/GlassCard";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from "react-markdown";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({ meta: [{ title: "Insights — Health Tracer" }] }),
  component: InsightsPage,
});

function InsightsPage() {
  const { messages, sendMessage, status } = useChat({ transport: new DefaultChatTransport({ api: "/api/chat" }) });
  useEffect(() => {
    if (messages.length === 0) sendMessage({ text: "Generate a friendly daily health report with sections for activity, nutrition, hydration, sleep, mind, and prayer. Give 3 specific suggestions for tomorrow." });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const text = messages.find(m=>m.role==="assistant")?.parts.map(p=>p.type==="text"?p.text:"").join("") ?? "";
  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-3xl font-bold">AI <span className="gradient-text">insights</span></h1>
      <GlassCard className="p-6 prose prose-invert prose-sm max-w-none">
        {status === "submitted" || status === "streaming" ? <p className="text-muted-foreground">Generating your report…</p> : null}
        <ReactMarkdown>{text || "Loading…"}</ReactMarkdown>
      </GlassCard>
    </div>
  );
}