import { useTranslation } from "react-i18next";
import type { Session } from "../types/session";
import { SessionRow } from "./SessionRow";
import { EmptyState } from "./EmptyState";

interface SessionListProps {
  sessions: Session[];
  onDelete: (id: string) => void;
  filtered: boolean;
}

export function SessionList({ sessions, onDelete, filtered }: SessionListProps) {
  const { t } = useTranslation();
  if (sessions.length === 0) {
    return (
      <EmptyState
        title={filtered ? t("sessions.emptyFiltered.title") : t("sessions.empty.title")}
        description={
          filtered ? t("sessions.emptyFiltered.description") : t("sessions.empty.description")
        }
      />
    );
  }
  return (
    <ul className="space-y-2">
      {sessions.map((s) => (
        <SessionRow key={s.id} session={s} onDelete={onDelete} />
      ))}
    </ul>
  );
}
