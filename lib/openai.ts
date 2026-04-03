import OpenAI from "openai";

let _client: OpenAI | null = null;

/** Lazy init so `next build` does not require OPENAI_API_KEY at module load. */
export function getOpenAI(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _client;
}
