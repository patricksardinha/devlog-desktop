import { useTranslation } from "react-i18next";
import type { Session } from "../types/session";

interface SessionRowProps {
  session: Session;
  onDelete: (id: string) => void;
}

export function SessionRow({ session, onDelete }: SessionRowProps) {
  const { t, i18n } = useTranslation();
  const date = new Date(session.createdAt).toLocaleString(
    i18n.resolvedLanguage ?? "en",
    { dateStyle: "medium", timeStyle: "short" },
  );
  return (
    <li className="border border-zinc-200 dark:border-zinc-800 rounded p-3">
      <div className="flex items-baseline gap-3">
        <h3 className="font-medium flex-1">{session.title}</h3>
        <span className="text-xs text-zinc-500">{date}</span>
        <span className="text-xs text-zinc-500">
          {t("sessions.row.minutes", { count: session.durationMinutes })}
        </span>
        {session.projectTag ? (
          <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">
            {session.projectTag}
          </span>
        ) : null}
      </div>
      {session.description ? (
        <p className="text-sm mt-2 text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
          {session.description}
        </p>
      ) : null}
      {session.blockers ? (
        <p className="text-sm mt-1 text-amber-700 dark:text-amber-400 whitespace-pre-wrap">
          ⚠ {session.blockers}
        </p>
      ) : null}
      <div className="mt-2 flex items-center gap-3">
        {!session.embedding ? (
          <span className="text-xs text-zinc-500" title={t("sessions.row.embeddingMissing")}>
            ◌ {t("sessions.row.embeddingMissing")}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => onDelete(session.id)}
          className="ml-auto text-xs text-red-600 dark:text-red-400 hover:underline"
        >
          {t("sessions.actions.delete")}
        </button>
      </div>
    </li>
  );
}
