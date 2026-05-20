import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SessionForm } from "../components/SessionForm";
import { SessionList } from "../components/SessionList";
import { DateRangeFilter } from "../components/DateRangeFilter";
import { TagFilter } from "../components/TagFilter";
import {
  deleteSession,
  listSessions,
} from "../services/sessionService";
import type { Session } from "../types/session";

function withinRange(iso: string, fromDate: string, toDate: string): boolean {
  if (!fromDate && !toDate) return true;
  const ts = Date.parse(iso);
  if (fromDate && ts < Date.parse(`${fromDate}T00:00:00`)) return false;
  if (toDate && ts > Date.parse(`${toDate}T23:59:59.999`)) return false;
  return true;
}

export function SessionsPage() {
  const { t } = useTranslation();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tag, setTag] = useState("");

  async function refresh() {
    setSessions(await listSessions());
  }

  useEffect(() => {
    void refresh();
  }, []);

  const tagOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of sessions) {
      if (s.projectTag) set.add(s.projectTag);
    }
    return [...set].sort();
  }, [sessions]);

  const filtered = useMemo(() => {
    return sessions.filter(
      (s) =>
        withinRange(s.createdAt, from, to) && (!tag || s.projectTag === tag),
    );
  }, [sessions, from, to, tag]);

  const hasFilters = Boolean(from || to || tag);

  async function handleDelete(id: string) {
    await deleteSession(id);
    await refresh();
  }

  return (
    <div className="space-y-8">
      <SessionForm onCreated={(s) => setSessions((prev) => [s, ...prev])} />

      <section className="space-y-3">
        <div className="flex items-baseline gap-4 flex-wrap">
          <h2 className="text-lg font-semibold">{t("sessions.listHeading")}</h2>
          <span className="text-sm text-zinc-500">{t("sessions.filters")}:</span>
          <DateRangeFilter
            from={from}
            to={to}
            onChange={(v) => {
              setFrom(v.from);
              setTo(v.to);
            }}
          />
          <TagFilter value={tag} options={tagOptions} onChange={setTag} />
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setFrom("");
                setTo("");
                setTag("");
              }}
              className="text-xs underline text-zinc-600 dark:text-zinc-400"
            >
              {t("sessions.actions.clearFilters")}
            </button>
          ) : null}
        </div>
        <SessionList
          sessions={filtered}
          onDelete={handleDelete}
          filtered={hasFilters}
        />
      </section>
    </div>
  );
}
