import type { GenerationRecord } from "@/server/katharift/generations";

export interface AgentQueueState {
  waitingColab: GenerationRecord[];
  rendering: boolean;
  lastCompleted: GenerationRecord | null;
}

// No polling or rendering of unauthenticated agent jobs while MCP is disabled.
export function useAgentQueue(): AgentQueueState {
  return { waitingColab: [], rendering: false, lastCompleted: null };
}
