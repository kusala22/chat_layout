import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Calls the Gemini API and returns parsed { explanation, updatedLayout }.
 * Handles markdown code fences and falls back to regex JSON extraction.
 *
 * @param {string} systemPrompt - Full system prompt with injected layout
 * @param {Array}  history      - Prior messages [{role, content}]
 * @param {string} userMessage  - Latest user instruction
 * @returns {{ explanation: string, updatedLayout: object }}
 */
export async function callLLM(systemPrompt, history, userMessage) {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-pro',
    systemInstruction: systemPrompt,
  });

  // Build chat history in Gemini format (role: user/model)
  const chatHistory = history.slice(-6).map(({ role, content }) => ({
    role: role === 'assistant' ? 'model' : 'user',
    parts: [{ text: content }],
  }));

  const chat = model.startChat({ history: chatHistory });
  const result = await chat.sendMessage(userMessage);
  const raw = result.response.text();

  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  const cleaned = raw
    .replace(/^```(?:json)?\s*/m, '')
    .replace(/\s*```\s*$/m, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Last resort: extract largest JSON object from response
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error(`LLM returned non-JSON response. Raw: ${cleaned.slice(0, 200)}`);
  }
}
