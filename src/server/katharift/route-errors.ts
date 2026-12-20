import { DatabaseConfigurationError } from "../../lib/db-policy.ts";
import { AuthConfigurationError, OwnerForbiddenError } from "./auth-policy.ts";

const INTERNAL_FS_ERROR_RE =
  /\b(ENOENT|EACCES|EPERM|EISDIR|ENOTDIR|EMFILE)\b|\/(var\/task|home|tmp|Users|app)\//i;

export function sanitizePublicErrorMessage(rawMessage: string, fallbackMessage: string): string {
  if (!rawMessage || INTERNAL_FS_ERROR_RE.test(rawMessage)) {
    return fallbackMessage;
  }
  return rawMessage;
}

export function krErrorResponse(
  err: unknown,
  fallbackMessage: string,
  defaultStatus = 400,
): Response {
  if (err instanceof DatabaseConfigurationError) {
    return Response.json(
      {
        error: err.message,
        code: err.code,
        db_mode: err.dbMode,
      },
      { status: err.status },
    );
  }
  if (err instanceof AuthConfigurationError || err instanceof OwnerForbiddenError) {
    return Response.json(
      {
        error: err.message,
        code: err.code,
      },
      { status: err.status },
    );
  }
  const rawMsg = err instanceof Error ? err.message : fallbackMessage;
  const msg = sanitizePublicErrorMessage(rawMsg, fallbackMessage);
  return Response.json({ error: msg }, { status: defaultStatus });
}
