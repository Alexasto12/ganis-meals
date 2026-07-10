import "server-only";
import { z } from "zod";

// Todo el parseo de lenguaje natural pasa SIEMPRE por MiniLiteLLM
// (MINILITELLM_BASE_URL). Nunca se llama a otro proveedor directamente.

const DEFAULT_MODEL = "deepseek-v4-flash";

const mealSchema = z.object({
  type: z.literal("meal"),
  kcal: z.number().min(0).max(10000),
  protein_g: z.number().min(0).max(1000),
  carbs_g: z.number().min(0).max(1000),
  fat_g: z.number().min(0).max(1000),
  tags: z.array(z.string().max(30)).max(8).default([]),
});

const exerciseSchema = z.object({
  type: z.literal("exercise"),
  exerciseType: z.string().min(1).max(40),
  durationMin: z.number().min(0).max(1440).nullable().default(null),
  sets: z.number().int().min(0).max(200).nullable().default(null),
  notes: z.string().max(300).default(""),
  tags: z.array(z.string().max(30)).max(8).default([]),
});

export const parsedLogSchema = z.discriminatedUnion("type", [
  mealSchema,
  exerciseSchema,
]);

export type ParsedLog = z.infer<typeof parsedLogSchema>;

const SYSTEM_PROMPT = `Eres el parser de una app de registro de comida y ejercicio.
El usuario describe en lenguaje natural (normalmente en español) algo que ha comido o un entrenamiento que ha hecho.

Responde SOLO con un objeto JSON válido, sin markdown, sin explicaciones y sin texto adicional. Usa exactamente uno de estos dos esquemas:

Si es comida:
{"type":"meal","kcal":<número>,"protein_g":<número>,"carbs_g":<número>,"fat_g":<número>,"tags":[<hasta 4 etiquetas cortas en minúsculas>]}

Si es ejercicio:
{"type":"exercise","exerciseType":"<fuerza|cardio|movilidad|deporte|otro>","durationMin":<número o null>,"sets":<número o null>,"notes":"<resumen muy breve>","tags":[<hasta 4 etiquetas cortas en minúsculas>]}

Reglas:
- Estima macros y calorías con raciones habituales en España si el usuario no da cantidades.
- Los números son totales de todo lo descrito, sin unidades y sin comillas.
- Si la duración o las series no se mencionan, usa null.
- Si el texto mezcla comida y ejercicio, clasifícalo por el elemento dominante.`;

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function chat(messages: ChatMessage[]): Promise<string> {
  const baseUrl = process.env.MINILITELLM_BASE_URL;
  const apiKey = process.env.MINILITELLM_API_KEY;
  if (!baseUrl || !apiKey) {
    throw new Error("MiniLiteLLM no está configurado");
  }

  const res = await fetch(`${baseUrl.replace(/\/+$/, "")}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.MINILITELLM_MODEL || DEFAULT_MODEL,
      messages,
      temperature: 0.2,
      max_tokens: 400,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Error del LLM (HTTP ${res.status})`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.length === 0) {
    throw new Error("Respuesta del LLM sin contenido");
  }
  return content;
}

function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("La respuesta no contiene JSON");
  }
  return text.slice(start, end + 1);
}

/**
 * Interpreta un registro en lenguaje natural. Reintenta una vez si el LLM
 * no devuelve JSON válido según el esquema.
 */
export async function parseNaturalLog(rawText: string): Promise<ParsedLog> {
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: rawText },
  ];

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const content = await chat(messages);
    try {
      return parsedLogSchema.parse(JSON.parse(extractJson(content)));
    } catch (err) {
      lastError = err;
      messages.push(
        { role: "assistant", content },
        {
          role: "user",
          content:
            "Eso no cumple el esquema. Devuelve SOLO el objeto JSON válido, sin markdown ni texto adicional.",
        },
      );
    }
  }
  throw new Error("No se pudo interpretar el registro", { cause: lastError });
}
