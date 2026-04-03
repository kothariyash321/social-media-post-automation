"use client";

type Mode = "text" | "file" | "url";

type Props = {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  text: string;
  url: string;
  onTextChange: (v: string) => void;
  onUrlChange: (v: string) => void;
  file: File | null;
  onFileChange: (f: File | null) => void;
};

export default function InputForm({
  mode,
  onModeChange,
  text,
  url,
  onTextChange,
  onUrlChange,
  file,
  onFileChange,
}: Props) {
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["text", "Paste text"],
            ["url", "Article URL"],
            ["file", "Upload file"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => onModeChange(m)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              mode === m
                ? "bg-gray-900 text-white"
                : "border border-gray-200 text-gray-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "text" && (
        <textarea
          className="mb-3 min-h-[160px] w-full resize-none rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-gray-400"
          placeholder="Paste transcript, talking points, or raw notes..."
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
        />
      )}

      {mode === "url" && (
        <input
          type="url"
          className="mb-3 w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-gray-400"
          placeholder="https://..."
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
        />
      )}

      {mode === "file" && (
        <div className="space-y-2">
          <input
            type="file"
            accept="audio/*,video/*"
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            className="mb-3 block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2"
          />
          {file && (
            <p className="text-xs text-gray-500">Selected: {file.name}</p>
          )}
        </div>
      )}
    </div>
  );
}
