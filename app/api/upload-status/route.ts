import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const upload_id = searchParams.get("upload_id");
  if (!upload_id) {
    return Response.json({ error: "upload_id is required" }, { status: 400 });
  }

  const { data, error } = await getSupabaseAdmin()
    .from("raw_uploads")
    .select("id, status, error_msg")
    .eq("id", upload_id)
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
}
