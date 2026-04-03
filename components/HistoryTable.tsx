import type { ContentDraft } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function HistoryTable({ drafts }: { drafts: ContentDraft[] }) {
  if (drafts.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No drafts yet. Generate content from the home page.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Platform</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Upload</th>
            <th className="px-4 py-3">Created</th>
          </tr>
        </thead>
        <tbody>
          {drafts.map((d) => (
            <tr key={d.id} className="border-b border-gray-50">
              <td className="px-4 py-3 font-medium">{d.platform}</td>
              <td className="px-4 py-3">
                <StatusBadge status={d.status} />
              </td>
              <td className="max-w-[200px] truncate px-4 py-3 font-mono text-xs text-gray-600">
                {d.upload_id}
              </td>
              <td className="px-4 py-3 text-gray-500">
                {d.created_at
                  ? new Date(d.created_at).toLocaleString()
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
