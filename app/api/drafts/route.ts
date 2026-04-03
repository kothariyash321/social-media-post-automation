import { getSupabaseAdmin } from "@/lib/supabase-admin";

const PLATFORM_ORDER = ["linkedin", "instagram", "x", "youtube"] as const;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const upload_id = searchParams.get("upload_id");
  const status = searchParams.get("status");

  let query = getSupabaseAdmin()
    .from("content_drafts")
    .select("*")
    .order("created_at", { ascending: true });

  if (upload_id) query = query.eq("upload_id", upload_id);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const rows = data ?? [];
  rows.sort(
    (a, b) =>
      PLATFORM_ORDER.indexOf(a.platform as (typeof PLATFORM_ORDER)[number]) -
      PLATFORM_ORDER.indexOf(b.platform as (typeof PLATFORM_ORDER)[number])
  );

  return Response.json({ data: rows });
}
