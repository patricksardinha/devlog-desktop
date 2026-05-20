import { useTranslation } from "react-i18next";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("theme.toggle")}
      className="border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
    >
      {theme === "dark" ? t("theme.light") : t("theme.dark")}
    </button>
  );
}
