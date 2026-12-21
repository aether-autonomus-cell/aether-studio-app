-- KathaRift AI Studio — generation queue (MCP + studio handoff)
-- Reversible via migrations/down/0003_katharift_generations.down.sql
--
-- Unowned rows by design (no accounts in this app): every generation is
-- world-readable so any connected client — the studio UI or an MCP agent —
-- can observe the queue. Never store personal or sensitive data here.

CREATE TABLE IF NOT EXISTS katharift_generations (
  generation_id TEXT PRIMARY KEY,
  source TEXT NOT NULL CHECK (source IN ('studio', 'mcp')),
  status TEXT NOT NULL CHECK (status IN ('queued', 'rendering', 'ready', 'failed')),
  kind TEXT NOT NULL CHECK (kind IN ('video', 'image')),
  prompt TEXT NOT NULL,
  camera_move TEXT,
  model TEXT NOT NULL DEFAULT 'kr-instant-v2',
  params_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  result_note TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_katharift_generations_status
  ON katharift_generations (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_katharift_generations_created
  ON katharift_generations (created_at DESC);
