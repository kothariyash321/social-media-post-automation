import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { SaveRequest } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as SaveRequest;
  const { draft_id, edited_text, status } = body;

  if (!draft_id || !status) {
    return Response.json(
      { error: "draft_id and status are required" },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = {
    status,
    edited_text: edited_text ?? null,
  };

  if (status === "approved") {
    updatePayload.approved_at = new Date().toISOString();
  }

  const { error } = await getSupabaseAdmin()
    .from("content_drafts")
    .update(updatePayload)
    .eq("id", draft_id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ success: true });
}
