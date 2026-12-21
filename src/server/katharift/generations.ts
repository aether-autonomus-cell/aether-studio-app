/**
 * Generation queue repository — unowned rows shared between MCP agents and
 * the studio UI (see migrations/0003_katharift_generations.sql for the schema contract).
 */
import { getSql } from "../../lib/db.ts";
import {
  GenerationParamsSchema,
  type GenerationParams,
  type GenerationStatus,
} from "../../lib/studio-spec.ts";

export interface GenerationRecord {
  generationId: string;
  source: "studio" | "mcp";
  status: GenerationStatus;
  kind: "video" | "image";
  prompt: string;
  camera: string[];
  model: string;
  params: GenerationParams;
  resultNote: string | null;
  errorMessage: string | null;
  createdAt: number;
  updatedAt: number;
}

interface RawRow {
  generation_id: string;
  source: string;
  status: string;
  kind: string;
  prompt: string;
  camera_move: string | null;
  model: string;
  params_json: GenerationParams | string;
  result_note: string | null;
  error_message: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

function toMs(value: Date | string): number {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? Date.now() : d.getTime();
}

function parseParams(raw: RawRow): GenerationParams {
  const parsed = typeof raw.params_json === "string" ? JSON.parse(raw.params_json) : raw.params_json;
  return GenerationParamsSchema.parse(parsed);
}

function toRecord(row: RawRow): GenerationRecord {
  const params = parseParams(row);
  return {
    generationId: row.generation_id,
    source: row.source === "mcp" ? "mcp" : "studio",
    status: row.status as GenerationStatus,
    kind: row.kind === "image" ? "image" : "video",
    prompt: row.prompt,
    camera: params.camera ?? [],
    model: row.model,
    params,
    resultNote: row.result_note,
    errorMessage: row.error_message,
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
  };
}

function newId(): string {
  return `gen_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface InsertGenerationInput {
  source: "studio" | "mcp";
  kind: "video" | "image";
  params: GenerationParams;
}

export async function insertGeneration(input: InsertGenerationInput): Promise<GenerationRecord> {
  const sql = await getSql();
  const id = newId();
  const rows = await sql<RawRow>`
    INSERT INTO katharift_generations
      (generation_id, source, status, kind, prompt, camera_move, model, params_json)
    VALUES
      (${id}, ${input.source}, 'queued', ${input.kind}, ${input.params.prompt},
       ${input.params.camera[0] ?? null}, ${input.params.model},
       ${JSON.stringify(input.params)}::jsonb)
    RETURNING *
  `;
  return toRecord(rows[0]);
}

export interface ListOptions {
  status?: GenerationStatus;
  limit?: number;
}

export async function listGenerations(opts: ListOptions = {}): Promise<GenerationRecord[]> {
  const sql = await getSql();
  const limit = Math.min(100, Math.max(1, opts.limit ?? 20));
  const rows = opts.status
    ? await sql<RawRow>`
        SELECT * FROM katharift_generations
        WHERE status = ${opts.status}
        ORDER BY created_at DESC
        LIMIT ${limit}
      `
    : await sql<RawRow>`
        SELECT * FROM katharift_generations
        ORDER BY created_at DESC
        LIMIT ${limit}
      `;
  return rows.map(toRecord);
}

export async function getGeneration(id: string): Promise<GenerationRecord | null> {
  const sql = await getSql();
  const rows = await sql<RawRow>`
    SELECT * FROM katharift_generations WHERE generation_id = ${id}
  `;
  return rows[0] ? toRecord(rows[0]) : null;
}

export interface UpdateGenerationInput {
  status?: GenerationStatus;
  resultNote?: string | null;
  errorMessage?: string | null;
}

export async function updateGeneration(
  id: string,
  patch: UpdateGenerationInput,
): Promise<GenerationRecord | null> {
  const sql = await getSql();
  const rows = await sql<RawRow>`
    UPDATE katharift_generations SET
      status = COALESCE(${patch.status ?? null}, status),
      result_note = COALESCE(${patch.resultNote ?? null}, result_note),
      error_message = COALESCE(${patch.errorMessage ?? null}, error_message),
      updated_at = NOW()
    WHERE generation_id = ${id}
    RETURNING *
  `;
  return rows[0] ? toRecord(rows[0]) : null;
}
