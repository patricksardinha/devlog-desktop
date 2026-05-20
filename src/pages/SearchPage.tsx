import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useOllamaStatus } from "../hooks/useOllamaStatus";
import { SessionRow } from "../components/SessionRow";
import type { SearchHit } from "../features/semanticSearch";

export function SearchPage() {
  const { t } = useTranslation();
  const { available } = useOllamaStatus();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setHits(null);
    try {
      const { semanticSearch } = await import("../features/semanticSearch");
      const results = await semanticSearch(query);
      setHits(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">{t("search.heading")}</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {t("search.description")}
      </p>

      {!available ? (
        <p className="text-sm rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 px-3 py-2">
          {t("ollama.explainUnavailable")}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search.placeholder")}
          disabled={!available}
          className="flex-1 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!available || busy || !query.trim()}
          className="bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 rounded px-4 py-2 text-sm disabled:opacity-50"
        >
          {busy ? t("search.searching") : t("search.submit")}
        </button>
      </form>

      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400">
          {t("search.error")}: {error}
        </p>
      ) : null}

      {hits ? (
        hits.length === 0 ? (
          <p className="text-sm text-zinc-500">{t("search.noResults")}</p>
        ) : (
          <ul className="space-y-2">
            {hits.map((hit) => (
              <li key={hit.session.id} className="space-y-1">
                <p className="text-xs text-zinc-500">
                  {t("search.score", { value: hit.score.toFixed(3) })}
                </p>
                <SessionRow session={hit.session} onDelete={() => undefined} />
              </li>
            ))}
          </ul>
        )
      ) : null}
    </div>
  );
}
