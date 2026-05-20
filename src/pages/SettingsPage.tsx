import { useTranslation } from "react-i18next";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageSwitch } from "../components/LanguageSwitch";

export function SettingsPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6 max-w-xl">
      <h2 className="text-lg font-semibold">{t("settings.heading")}</h2>

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-zinc-500">
          {t("settings.themeSection")}
        </h3>
        <ThemeToggle />
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-zinc-500">
          {t("settings.languageSection")}
        </h3>
        <LanguageSwitch />
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-zinc-500">
          {t("settings.aboutSection")}
        </h3>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          {t("settings.aboutBody")}
        </p>
      </section>
    </div>
  );
}
