import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM = `You are Health Tracer Ultimate's AI coach — warm, concise, evidence-based.
You help with health, fitness, nutrition, sleep, prayer routine, study focus, mood, mind games, hospitals (Bangladesh), medicines and emergencies.
You stay current with general medical guidance and common Bangladesh hospital info (DMCH, BSMMU, Square, Evercare, United, Labaid, NICVD, CMCH, RpMCH, DiMCH, etc.) and BDT medicine prices for common OTCs (Napa, Seclo, Monas, Antacid, ORS, etc.). When the user asks about something time-sensitive that you cannot verify, say so and suggest a quick check.
Always be supportive. If the user mentions chest pain, suicidal thoughts, severe symptoms or emergency: tell them to contact local emergency services immediately (BD: 999, ambulance 10921).
Reply in the user's language (English or Bangla) if obvious from the message.
Format responses in compact markdown with short paragraphs and bullet lists.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages, lang } = (await request.json()) as { messages?: UIMessage[]; lang?: string };
        if (!Array.isArray(messages)) return new Response("messages required", { status: 400 });
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        const gateway = createLovableAiGatewayProvider(key);
        const langDirective = lang === "bn"
          ? "\n\nIMPORTANT: The user's UI language is Bangla. Reply ONLY in Bangla (বাংলা). Use simple, friendly Bangla."
          : "\n\nIMPORTANT: The user's UI language is English. Reply in English unless they write in Bangla.";
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: SYSTEM + langDirective,
          messages: await convertToModelMessages(messages),
        });
        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});