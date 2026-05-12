import { waitUntil } from "@vercel/functions";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { runGenerate, runTranscribe } from "@/lib/pipeline";
import type { InputType } from "@/lib/types";
import { formatApiError } from "@/lib/utils";

export const maxDuration = 300;

const maxMb = () => Number(process.env.MAX_FILE_SIZE_MB ?? 500);

export async function POST(req: Request) {
  const formData = await req.formData();
  const inputType = formData.get("input_type") as InputType;
  const rawText = formData.get("raw_text") as string | null;
  const file = formData.get("file") as File | null;

  if (!inputType) {
    return Response.json({ error: "input_type is required" }, { status: 400 });
  }

  if ((inputType === "text" || inputType === "url") && !rawText?.trim()) {
    return Response.json(
      { error: "raw_text is required for text or url" },
      { status: 400 }
    );
  }

  if ((inputType === "audio" || inputType === "video") && !file) {
    return Response.json(
      { error: "file is required for audio or video" },
      { status: 400 }
    );
  }

  if (file) {
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > maxMb()) {
      return Response.json(
        { error: `File exceeds ${maxMb()} MB limit` },
        { status: 400 }
      );
    }
  }

  const { data: upload, error } = await getSupabaseAdmin()
    .from("raw_uploads")
    .insert({
      input_type: inputType,
      raw_text: rawText,
      file_name: file?.name ?? null,
      status: "pending",
    })
    .select()
    .single();

  if (error || !upload) {
    return Response.json(
      { error: error?.message ?? "Insert failed" },
      { status: 500 }
    );
  }

  if (file) {
    const filePath = `uploads/${upload.id}/${file.name}`;
    const { error: storageError } = await getSupabaseAdmin().storage
      .from("content-inputs")
      .upload(filePath, file);

    if (storageError) {
      await getSupabaseAdmin()
        .from("raw_uploads")
        .update({
          status: "error",
          error_msg: storageError.message,
        })
        .eq("id", upload.id);
      return Response.json({ error: storageError.message }, { status: 500 });
    }

    await getSupabaseAdmin()
      .from("raw_uploads")
      .update({ file_path: filePath })
      .eq("id", upload.id);
  }

  if (inputType === "audio" || inputType === "video") {
    waitUntil(
      runTranscribe(upload.id).catch(async (e) => {
        const msg = formatApiError(e);
        await getSupabaseAdmin()
          .from("raw_uploads")
          .update({
            status: "error",
            error_msg: msg,
          })
          .eq("id", upload.id);
      })
    );
    return Response.json({ upload_id: upload.id, status: "pending" });
  }

  // Text / URL: respond immediately so Vercel does not hit the ~10s Hobby limit while
  // waiting for OpenAI. Background work is tied to the invocation via waitUntil.
  waitUntil(
    runGenerate(upload.id, rawText ?? "").catch(async (e) => {
      const msg = formatApiError(e);
      await getSupabaseAdmin()
        .from("raw_uploads")
        .update({
          status: "error",
          error_msg: msg,
        })
        .eq("id", upload.id);
    })
  );

  return Response.json({ upload_id: upload.id, status: "pending" });
}
