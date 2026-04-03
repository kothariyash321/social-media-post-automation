import type { DraftStatus } from "@/lib/types";

const styles: Record<DraftStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border border-amber-200",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
};

export default function StatusBadge({ status }: { status: DraftStatus }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
