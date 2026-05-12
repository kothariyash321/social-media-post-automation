import Link from "next/link";
import HistoryTable from "@/components/HistoryTable";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { ContentDraft } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let drafts: ContentDraft[] = [];
  let error: string | null = null;

  try {
    const { data, error: qErr } = await getSupabaseAdmin()
      .from("content_drafts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (qErr) {
      error = qErr.message;
    } else {
      drafts = (data ?? []) as ContentDraft[];
    }
  } catch (e) {
    error =
      e instanceof Error
        ? e.message
        : "Could not load dashboard. Check Supabase env and schema.";
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Draft history</h1>
        <Link
          href="/"
          className="text-sm font-medium text-gray-700 underline-offset-4 hover:underline"
        >
          ← Generate
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {error} — Run the SQL in{" "}
          <code className="rounded bg-white px-1">supabase/schema.sql</code>.
          Locally: <code className="rounded bg-white px-1">.env.local</code>.
          On Vercel: Project → Settings → Environment Variables (same names),
          enable for Production (and Preview if you use preview URLs), then
          redeploy.
        </p>
      )}

      <HistoryTable drafts={drafts} />
    </main>
  );
}
