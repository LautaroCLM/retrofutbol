import { STATUS_LABELS } from "../../transitions";
import { formatWhen } from "../date";
import type { HistoryEntry } from "../queries";

/** Historial de estados: qué cambió, cuándo y quién (el vencimiento automático figura como «Sistema»). */
export function StatusTimeline({
  history,
  staffNames,
}: {
  history: HistoryEntry[];
  staffNames: Record<string, string>;
}) {
  return (
    <ol className="grid gap-3 border-l-2 border-ink pl-4">
      {history.map((h) => (
        <li key={h.id} className="grid gap-0.5">
          <span className="font-bold">{STATUS_LABELS[h.toStatus]}</span>
          <span className="text-admin-small text-muted">
            {formatWhen(h.atMs)} ·{" "}
            {h.changedBy === "system"
              ? "Sistema"
              : h.changedBy === "checkout"
                ? "Cliente"
                : (staffNames[h.changedBy] ?? "Equipo")}
          </span>
          {h.note ? <span>{h.note}</span> : null}
        </li>
      ))}
    </ol>
  );
}
