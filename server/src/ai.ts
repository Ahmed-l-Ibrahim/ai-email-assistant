import OpenAI from "openai";
import { z } from "zod";

const { AI_BASE_URL, AI_API_KEY, AI_MODEL } = process.env;

if (!AI_BASE_URL || !AI_API_KEY || !AI_MODEL) {
  throw new Error("Set AI_BASE_URL, AI_API_KEY and AI_MODEL in your .env file");
}

const model = AI_MODEL;
const client = new OpenAI({ baseURL: AI_BASE_URL, apiKey: AI_API_KEY });

export async function askAI(instructions: string, message: string): Promise<string> {
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: instructions },
      { role: "user", content: message },
    ],
  });
  return response.choices[0]?.message.content ?? "";
}

export async function askAIForJson<T>(
  schema: z.ZodType<T>,
  instructions: string,
  message: string,
): Promise<T> {
  const fullInstructions = `${instructions}
Reply with only JSON that matches this JSON Schema:
${JSON.stringify(z.toJSONSchema(schema))}`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const answer = await askAI(fullInstructions, message);
    try {
      const json = answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1);
      return schema.parse(JSON.parse(json));
    } catch {
      console.warn(`Attempt ${attempt}: the AI's answer had the wrong shape`);
    }
  }
  throw new Error("The AI did not give a usable answer");
}