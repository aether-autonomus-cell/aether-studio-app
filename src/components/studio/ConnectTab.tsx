import { ShieldAlert } from "lucide-react";
import type { AgentQueueState } from "@/lib/agent-queue";

export function ConnectTab(_props: { queue: AgentQueueState }) {
  return (
    <section className="kr-card rounded-xl p-5 max-w-3xl">
      <h2 className="text-base font-semibold flex items-center gap-2"><ShieldAlert size={18} /> MCP disabled</h2>
      <p className="text-sm text-[var(--kr-muted)] mt-3 leading-relaxed">
        Security ke liye MCP aur agent queue disabled hain. Authentication aur authorization implement aur test
        hone tak agents connect ya jobs submit nahi kar sakte. Browser renderer aur manual Colab handoff available hain.
      </p>
    </section>
  );
}
