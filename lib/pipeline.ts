import "server-only";

import { getOpenAI } from "@/lib/openai";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { SAAD_VOICE_GUIDE, buildGenerationPrompt } from "@/lib/prompts";
import type { PlatformDrafts } from "@/lib/types";
import { guessMimeFromFilename } from "@/lib/utils";
import { toFile } from "openai";

const PLATFORMS = ["linkedin", "instagram", "x", "youtube"] as const;

export async function runGenerate(uploadId: string, content: string) {
  await getSupabaseAdmin()
    .from("raw_uploads")
    .update({ status: "generating" })
    .eq("id", uploadId);

  const model = process.env.OPENAI_MODEL ?? "gpt-4o";

  const response = await getOpenAI().chat.completions.create({
    model,
    max_tokens: Number(process.env.OPENAI_MAX_TOKENS ?? 2000),
    messages: [
      { role: "system", content: SAAD_VOICE_GUIDE },
      { role: "user", content: buildGenerationPrompt(content) },
    ],
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0].message.content ?? "{}";
  let drafts: PlatformDrafts;
  try {
    drafts = JSON.parse(raw) as PlatformDrafts;
  } catch {
    await getSupabaseAdmin()
      .from("raw_uploads")
      .update({
        status: "error",
        error_msg: "Failed to parse AI response",
      })
      .eq("id", uploadId);
    throw new Error("Failed to parse AI response");
  }

  const insertRows = PLATFORMS.map((platform) => ({
    upload_id: uploadId,
    platform,
    draft_text: drafts[platform] ?? "",
    model_used: model,
    status: "pending" as const,
  }));

  const { error: insertErr } = await getSupabaseAdmin()
    .from("content_drafts")
    .insert(insertRows);

  if (insertErr) {
    await getSupabaseAdmin()
      .from("raw_uploads")
      .update({
        status: "error",
        error_msg: insertErr.message,
      })
      .eq("id", uploadId);
    throw insertErr;
  }

  await getSupabaseAdmin()
    .from("raw_uploads")
    .update({ status: "complete" })
    .eq("id", uploadId);
}

export async function runTranscribe(uploadId: string) {
  await getSupabaseAdmin()
    .from("raw_uploads")
    .update({ status: "transcribing" })
    .eq("id", uploadId);

  const { data: upload, error: upErr } = await getSupabaseAdmin()
    .from("raw_uploads")
    .select("*")
    .eq("id", uploadId)
    .single();

  if (upErr || !upload?.file_path || !upload.file_name) {
    await getSupabaseAdmin()
      .from("raw_uploads")
      .update({
        status: "error",
        error_msg: upErr?.message ?? "Missing file for transcription",
      })
      .eq("id", uploadId);
    throw new Error("Upload record or file missing");
  }

  const { data: blob, error: dlErr } = await getSupabaseAdmin().storage
    .from("content-inputs")
    .download(upload.file_path);

  if (dlErr || !blob) {
    await getSupabaseAdmin()
      .from("raw_uploads")
      .update({
        status: "error",
        error_msg: dlErr?.message ?? "Download failed",
      })
      .eq("id", uploadId);
    throw dlErr ?? new Error("Download failed");
  }

  const buf = Buffer.from(await blob.arrayBuffer());
  const mime = guessMimeFromFilename(upload.file_name);
  const file = await toFile(buf, upload.file_name, { type: mime });

  const whisperModel = process.env.OPENAI_WHISPER_MODEL ?? "whisper-1";

  const transcription = await getOpenAI().audio.transcriptions.create({
    model: whisperModel,
    file,
    response_format: "verbose_json",
  });

  await getSupabaseAdmin().from("transcripts").insert({
    upload_id: uploadId,
    raw_transcript: transcription.text,
    duration_seconds: Math.round(transcription.duration ?? 0),
    whisper_model: whisperModel,
  });

  await runGenerate(uploadId, transcription.text);
}
