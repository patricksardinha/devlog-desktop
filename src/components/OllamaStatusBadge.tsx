import { useTranslation } from "react-i18next";
import { useOllamaStatus } from "../hooks/useOllamaStatus";

export function OllamaStatusBadge() {
  const { t } = useTranslation();
  const { available } = useOllamaStatus();
  const dot = available ? "bg-emerald-500" : "bg-zinc-400";
  const label = available ? t("ollama.available") : t("ollama.unavailable");
  return (
    <span
      title={available ? undefined : t("ollama.explainUnavailable")}
      className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400"
    >
      <span className={`inline-block w-2 h-2 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
