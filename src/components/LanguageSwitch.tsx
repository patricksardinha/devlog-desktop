import { useTranslation } from "react-i18next";

export function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  return (
    <select
      aria-label={t("language.label")}
      value={i18n.resolvedLanguage ?? "en"}
      onChange={(e) => void i18n.changeLanguage(e.target.value)}
      className="bg-transparent border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1 text-sm"
    >
      <option value="en">{t("language.en")}</option>
      <option value="fr">{t("language.fr")}</option>
    </select>
  );
}
