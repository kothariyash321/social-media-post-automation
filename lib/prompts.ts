export { SAAD_VOICE_GUIDE } from "./voiceGuide";

export function buildGenerationPrompt(rawContent: string): string {
  return `Here is the raw content to transform:
---
${rawContent}
---
Generate exactly 4 platform drafts based on the voice guide.
Return ONLY a valid JSON object. No preamble, no explanation,
no markdown code fences. Exact format:
{
  "linkedin": "full post text here",
  "instagram": "full caption here",
  "x": "tweet 1 text\\n\\ntweet 2 text\\n\\ntweet 3 text",
  "youtube": "full description here"
}
`;
}
