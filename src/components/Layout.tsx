import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitch } from "./LanguageSwitch";
import { OllamaStatusBadge } from "./OllamaStatusBadge";

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    "px-2 py-1 rounded text-sm",
    isActive
      ? "bg-zinc-200 dark:bg-zinc-800 font-medium"
      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100",
  ].join(" ");

export function Layout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-3 flex items-center gap-6">
        <div>
          <p className="font-semibold">{t("app.title")}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t("app.tagline")}
          </p>
        </div>
        <nav className="flex gap-1">
          <NavLink to="/" end className={navClass}>
            {t("nav.sessions")}
          </NavLink>
          <NavLink to="/summary" className={navClass}>
            {t("nav.summary")}
          </NavLink>
          <NavLink to="/search" className={navClass}>
            {t("nav.search")}
          </NavLink>
          <NavLink to="/settings" className={navClass}>
            {t("nav.settings")}
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <OllamaStatusBadge />
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 px-6 py-6 max-w-5xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
