import { createFileRoute } from "@tanstack/react-router";
import { generateText } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM = `You are Health Tracer's AI symptom triage assistant for users in Bangladesh.
You are NOT a doctor and must say so. Given symptoms, age, gender and notes, respond with strict JSON only (no prose, no code fences) matching:
{
  "summary": string,
  "urgency": "self-care" | "see-doctor-soon" | "urgent" | "emergency",
  "possible_conditions": [{"name": string, "likelihood": "low"|"medium"|"high", "why": string}],
  "specialist": string,
  "recommended_tests": string[],
  "self_care": string[],
  "red_flags": string[],
  "otc_medicines": [{"name": string, "for": string, "typical_price_bdt": string, "notes": string}],
  "hospitals_bd": [{"name": string, "city": string, "phone": string}],
  "disclaimer": string
}
Use Bangladesh hospital names (DMCH, BSMMU, Square, Evercare, United, Labaid, NICVD, CMCH, etc.) and realistic BDT prices for common OTC meds (Napa, Seclo, Monas, Antacid, ORS, etc.). If symptoms suggest emergency (chest pain, stroke signs, severe bleeding, breathing difficulty, suicidal ideation) set urgency "emergency" and tell user to call 999 immediately.`;

export const Route = createFileRoute("/api/diagnose")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json().catch(() => ({})) as { symptoms?: string; age?: number; gender?: string; notes?: string; lang?: string };
        if (!body.symptoms) return new Response("symptoms required", { status: 400 });
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        const gateway = createLovableAiGatewayProvider(key);
        const prompt = `Language: ${body.lang === "bn" ? "Bangla (বাংলা)" : "English"}
Age: ${body.age ?? "unknown"} · Gender: ${body.gender ?? "unknown"}
Symptoms: ${body.symptoms}
Notes: ${body.notes ?? "none"}
Return ONLY the JSON object.`;
        try {
          const { text } = await generateText({
            model: gateway("google/gemini-3.5-flash"),
            system: SYSTEM,
            prompt,
          });
          const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "");
          const json = JSON.parse(cleaned);
          return Response.json(json);
        } catch (e: any) {
          return new Response(`AI error: ${e?.message ?? "unknown"}`, { status: 500 });
        }
      },
    },
  },
});