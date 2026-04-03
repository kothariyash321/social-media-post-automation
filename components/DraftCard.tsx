"use client";

import { useEffect, useState } from "react";
import type { ContentDraft } from "@/lib/types";

type Props = {
  draft: ContentDraft;
  onStatusChange: (
    id: string,
    status: "approved" | "rejected",
    text: string
  ) => void;
};

const PLATFORM_LABELS: Record<string, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  x: "X / Twitter",
  youtube: "YouTube",
};

export default function DraftCard({ draft, onStatusChange }: Props) {
  const [text, setText] = useState(draft.draft_text);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setText(draft.draft_text);
  }, [draft.id, draft.draft_text]);

  const handleAction = async (status: "approved" | "rejected") => {
    setLoading(true);
    await fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        draft_id: draft.id,
        edited_text: text,
        status,
      }),
    });
    onStatusChange(draft.id, status, text);
    setLoading(false);
  };

  const isDone = draft.status !== "pending";

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border p-4 ${
        draft.status === "approved"
          ? "border-green-200 bg-green-50"
          : draft.status === "rejected"
            ? "border-red-100 bg-red-50"
            : "border-gray-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
          {PLATFORM_LABELS[draft.platform]}
        </span>
        {isDone && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              draft.status === "approved"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600"
            }`}
          >
            {draft.status}
          </span>
        )}
      </div>
      <textarea
        className="min-h-[160px] w-full resize-none rounded-lg border border-gray-100 bg-white p-3 text-sm text-gray-800 outline-none focus:border-gray-300"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={isDone}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{text.length} chars</span>
        {!isDone && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleAction("rejected")}
              disabled={loading}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-50"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => handleAction("approved")}
              disabled={loading}
              className="rounded-lg bg-gray-900 px-4 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-40"
            >
              {loading ? "Saving..." : "Approve"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
