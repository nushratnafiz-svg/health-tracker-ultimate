import { createFileRoute } from "@tanstack/react-router";
import { generateText } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM = `You are a healthy-cooking AI for Bangladesh users.
Given an image of ingredients (or a text list), return STRICT JSON only:
{
  "detected_ingredients": string[],
  "recipes": [
    {
      "name": string,
      "cuisine": string,
      "difficulty": "easy" | "medium" | "hard",
      "minutes": number,
      "kcal_per_serving": number,
      "servings": number,
      "ingredients": string[],
      "steps": string[],
      "benefits": string[],
      "tags": string[]
    }
  ]
}
Return 3 recipes, prefer healthy, local Bangladeshi/South-Asian options when ingredients allow.
If user passed language=bn, write recipe names, steps, and benefits in Bangla; ingredient names can stay in English.`;

export const Route = createFileRoute("/api/recipes")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json().catch(() => ({})) as { image?: string; ingredients?: string; lang?: string };
        if (!body.image && !body.ingredients) return new Response("image or ingredients required", { status: 400 });
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        const gateway = createLovableAiGatewayProvider(key);
        const prompt = `Language: ${body.lang === "bn" ? "Bangla" : "English"}
Ingredients (text, optional): ${body.ingredients || "(use the image)"}
Return ONLY the JSON object.`;
        try {
          const content: any[] = [{ type: "text", text: prompt }];
          if (body.image) content.push({ type: "image", image: body.image });
          const { text } = await generateText({
            model: gateway("google/gemini-2.5-flash"),
            system: SYSTEM,
            messages: [{ role: "user", content }],
          });
          const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "");
          return Response.json(JSON.parse(cleaned));
        } catch (e: any) {
          return new Response(`AI error: ${e?.message ?? "unknown"}`, { status: 500 });
        }
      },
    },
  },
});