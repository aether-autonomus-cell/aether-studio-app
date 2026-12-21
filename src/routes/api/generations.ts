import { createFileRoute } from "@tanstack/react-router";

// The queue is an alternate unauthenticated path to agent jobs. Keep it closed
// along with MCP until proper access controls have been implemented and tested.
const disabled = () => Response.json(
  { error: "QUEUE_DISABLED", message: "Agent queue is disabled until authentication and authorization are implemented." },
  { status: 503, headers: { "Cache-Control": "no-store" } },
);

export const Route = createFileRoute("/api/generations")({
  server: { handlers: { GET: disabled, POST: disabled, PATCH: disabled } },
});
