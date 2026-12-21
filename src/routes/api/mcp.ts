import { createFileRoute } from "@tanstack/react-router";

// Fail closed until authentication AND authorization are implemented and tested.
const disabled = () => Response.json(
  { error: "MCP_DISABLED", message: "MCP is disabled until authentication and authorization are implemented." },
  { status: 503, headers: { "Cache-Control": "no-store" } },
);

export const Route = createFileRoute("/api/mcp")({
  server: { handlers: { GET: disabled, POST: disabled, DELETE: disabled } },
});
