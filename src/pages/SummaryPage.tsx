import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOllamaStatus } from "../hooks/useOllamaStatus";

export function SummaryPage() {
  const { t } = useTranslation();
  const { available } = useOllamaStatus();
  const [output, setOutput] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    // Agent 5 replaces this stub with the real generator.
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      const { generateWeeklySummary } = await import(
        "../features/weeklySummary"
      );
      const md = await generateWeeklySummary();
      setOutput(md);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  async function handleExport() {
    const { exportMarkdown } = await import("../features/exportMarkdown");
    await exportMarkdown("devlog-weekly-summary.md", output);
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">{t("summary.heading")}</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {t("summary.description")}
      </p>

      {!available ? (
        <p className="text-sm rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 px-3 py-2">
          {t("ollama.explainUnavailable")}
        </p>
      ) : null}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!available || busy}
          className="bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 rounded px-4 py-2 text-sm disabled:opacity-50"
        >
          {busy ? t("summary.generating") : t("summary.generate")}
        </button>
        {output ? (
          <>
            <button
              type="button"
              onClick={handleCopy}
              className="border border-zinc-300 dark:border-zinc-700 rounded px-4 py-2 text-sm"
            >
              {copied ? t("summary.copied") : t("summary.copy")}
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="border border-zinc-300 dark:border-zinc-700 rounded px-4 py-2 text-sm"
            >
              {t("summary.export")}
            </button>
          </>
        ) : null}
      </div>

      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400">
          {t("summary.error")}: {error}
        </p>
      ) : null}

      {output ? (
        <pre className="whitespace-pre-wrap text-sm border border-zinc-200 dark:border-zinc-800 rounded p-4 bg-zinc-50 dark:bg-zinc-900">
          {output}
        </pre>
      ) : null}
    </div>
  );
}
