import type { ContentDraft } from "@/lib/types";
import DraftCard from "./DraftCard";

type Props = {
  drafts: ContentDraft[];
  onStatusChange: (
    id: string,
    status: "approved" | "rejected",
    text: string
  ) => void;
};

export default function DraftGrid({ drafts, onStatusChange }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {drafts.map((d) => (
        <DraftCard key={d.id} draft={d} onStatusChange={onStatusChange} />
      ))}
    </div>
  );
}
