"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import DraftGrid from "@/components/DraftGrid";
import InputForm from "@/components/InputForm";
import type { ContentDraft } from "@/lib/types";

type Mode = "text" | "file" | "url";

export default function Home() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const submit = async () => {
    setLoading(true);
    setDrafts([]);
    setPipelineError(null);
    setStatusMsg("Uploading...");

    const fd = new FormData();
    if (mode === "text") {
      fd.append("input_type", "text");
      fd.append("raw_text", text);
    } else if (mode === "url") {
      fd.append("input_type", "url");
      fd.append("raw_text", url);
    } else if (file) {
      const isVideo = file.type.startsWith("video/");
      fd.append("input_type", isVideo ? "video" : "audio");
      fd.append("file", file);
    } else {
      setLoading(false);
      setStatusMsg("");
      return;
    }

    let res: Response;
    try {
      res = await fetch("/api/ingest", { method: "POST", body: fd });
    } catch {
      setPipelineError("Network error — try again.");
      setLoading(false);
      setStatusMsg("");
      return;
    }

    const json = (await res.json()) as {
      upload_id?: string;
      status?: string;
      error?: string;
    };

    if (!res.ok) {
      setPipelineError(json.error ?? "Request failed");
      setLoading(false);
      setStatusMsg("");
      return;
    }

    const upload_id = json.upload_id!;
    if (json.status === "complete") {
      const d = await fetch(`/api/drafts?upload_id=${upload_id}`).then((r) =>
        r.json()
      );
      setDrafts(d.data ?? []);
      setLoading(false);
      setStatusMsg("");
      return;
    }

    setStatusMsg("Generating drafts…");

    const check = async () => {
      const st = await fetch(`/api/upload-status?upload_id=${upload_id}`).then(
        (r) => r.json()
      );
      if (st.status === "error") {
        if (pollRef.current) clearInterval(pollRef.current);
        setPipelineError(st.error_msg ?? "Pipeline failed");
        setLoading(false);
        setStatusMsg("");
        return;
      }
      const { data } = await fetch(`/api/drafts?upload_id=${upload_id}`).then(
        (r) => r.json()
      );
      if (data?.length === 4) {
        if (pollRef.current) clearInterval(pollRef.current);
        setDrafts(data);
        setLoading(false);
        setStatusMsg("");
      }
    };

    if (pollRef.current) clearInterval(pollRef.current);
    void check();
    pollRef.current = setInterval(() => void check(), 2000);
  };

  const handleStatusChange = (
    id: string,
    status: "approved" | "rejected",
    txt: string
  ) => {
    setDrafts((d) =>
      d.map((dr) =>
        dr.id === id ? { ...dr, status, edited_text: txt } : dr
      )
    );
  };

  const canSubmit =
    mode === "text"
      ? !!text.trim()
      : mode === "url"
        ? !!url.trim()
        : !!file;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-1 text-2xl font-semibold">Content Pipeline</h1>
          <p className="text-sm text-gray-500">
            Paste a transcript, an article URL, or upload a recording. Get 4
            platform drafts in Saad&apos;s voice.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-gray-700 underline-offset-4 hover:underline"
        >
          Draft history →
        </Link>
      </div>

      <InputForm
        mode={mode}
        onModeChange={setMode}
        text={text}
        url={url}
        onTextChange={setText}
        onUrlChange={setUrl}
        file={file}
        onFileChange={setFile}
      />

      <div className="mb-8 flex justify-end">
        <button
          type="button"
          onClick={submit}
          disabled={loading || !canSubmit}
          className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm text-white hover:bg-gray-700 disabled:opacity-40"
        >
          {loading ? statusMsg || "Processing..." : "Generate drafts"}
        </button>
      </div>

      {pipelineError && (
        <p className="mb-4 text-sm text-red-600" role="alert">
          {pipelineError}
        </p>
      )}

      {drafts.length === 4 && (
        <DraftGrid drafts={drafts} onStatusChange={handleStatusChange} />
      )}
    </main>
  );
}
