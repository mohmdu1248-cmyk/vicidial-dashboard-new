import { AgentData } from "@/services/api";
import { cn } from "@/lib/utils";

export const AgentRow = ({
  station,
  agent,
  sessionId,
  status,
  callTime,
  campaign,
  callsCount,
  inbCalls,
  hold,
  inGroup,
}: AgentData) => {
  // Determine color based on status
  let statusColor = "bg-slate-50 text-slate-500 border-l-4 border-l-slate-300"; // Default/Offline

  if (status === "READY") {
    statusColor = "bg-blue-50 text-blue-700 border-l-4 border-l-blue-500";
  } else if (status === "INCALL") {
    statusColor = "bg-red-50 text-red-700 border-l-4 border-l-red-500";
  } else if (status === "PAUSED") {
    statusColor = "bg-amber-50 text-amber-700 border-l-4 border-l-amber-500";
  } else if (status === "RINGING") {
    statusColor = "bg-purple-50 text-purple-700 border-l-4 border-l-purple-500";
  }

  return (
    <tr className={cn("text-xs font-medium transition-colors hover:bg-slate-100", statusColor)}>
      {/* Station */}
      <td className="p-3 font-mono text-slate-700 whitespace-nowrap">
        {station || "—"}
      </td>

      {/* User */}
      <td className="p-3 font-semibold whitespace-nowrap">
        {agent}
      </td>

      {/* Session ID */}
      <td className="p-3 font-mono text-slate-500 whitespace-nowrap">
        {sessionId || "—"}
      </td>

      {/* Status */}
      <td className="p-3 font-bold uppercase tracking-wider whitespace-nowrap">
        {status}
      </td>

      {/* Time */}
      <td className="p-3 text-right font-mono font-bold whitespace-nowrap">
        {callTime}
      </td>

      {/* Campaign */}
      <td className="p-3 whitespace-nowrap">
        <span className="px-2 py-0.5 bg-white/50 rounded border border-black/5">
          {campaign}
        </span>
      </td>

      {/* Calls */}
      <td className="p-3 text-center font-mono font-bold whitespace-nowrap">
        {callsCount || "0"}
      </td>

      {/* Inb Calls */}
      <td className="p-3 text-center font-mono whitespace-nowrap">
        {inbCalls || "0"}
      </td>

      {/* Hold */}
      <td className="p-3 text-center font-mono whitespace-nowrap">
        {hold || "0"}
      </td>

      {/* In-Group */}
      <td className="p-3 font-mono text-slate-600 whitespace-nowrap">
        {inGroup || "—"}
      </td>
    </tr>
  );
};
