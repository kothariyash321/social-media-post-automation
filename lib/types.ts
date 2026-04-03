export type InputType = "text" | "audio" | "video" | "url";
export type Platform = "linkedin" | "instagram" | "x" | "youtube";
export type DraftStatus = "pending" | "approved" | "rejected";
export type UploadStatus =
  | "pending"
  | "transcribing"
  | "generating"
  | "complete"
  | "error";

export interface RawUpload {
  id: string;
  input_type: InputType;
  raw_text: string | null;
  file_path: string | null;
  file_name: string | null;
  status: UploadStatus;
  error_msg: string | null;
  created_at: string;
}

export interface ContentDraft {
  id: string;
  upload_id: string;
  platform: Platform;
  draft_text: string;
  edited_text: string | null;
  status: DraftStatus;
  model_used: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface PlatformDrafts {
  linkedin: string;
  instagram: string;
  x: string;
  youtube: string;
}

export interface GenerateRequest {
  upload_id: string;
  content: string;
}

export interface SaveRequest {
  draft_id: string;
  edited_text: string;
  status: "approved" | "rejected";
}
