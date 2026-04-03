-- Hone Content Pipeline — idempotent (safe to re-run)

CREATE TABLE IF NOT EXISTS raw_uploads (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  input_type   text NOT NULL CHECK (input_type IN ('text','audio','video','url')),
  raw_text     text,
  file_path    text,
  file_name    text,
  status       text NOT NULL DEFAULT 'pending',
  error_msg    text,
  created_at   timestamptz DEFAULT now(),
  updated_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transcripts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id        uuid REFERENCES raw_uploads(id) ON DELETE CASCADE,
  raw_transcript   text NOT NULL,
  duration_seconds integer,
  whisper_model    text,
  created_at       timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_drafts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id    uuid REFERENCES raw_uploads(id) ON DELETE CASCADE,
  platform     text NOT NULL CHECK (platform IN ('linkedin','instagram','x','youtube')),
  draft_text   text NOT NULL,
  edited_text  text,
  status       text NOT NULL DEFAULT 'pending',
  model_used   text,
  approved_at  timestamptz,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS voice_guide_config (
  key        text PRIMARY KEY,
  value      text NOT NULL,
  updated_at timestamptz DEFAULT now()
);
