import { useTranslation } from "react-i18next";

interface TagFilterProps {
  value: string;
  options: string[];
  onChange: (next: string) => void;
}

export function TagFilter({ value, options, onChange }: TagFilterProps) {
  const { t } = useTranslation();
  return (
    <label className="flex items-center gap-1 text-sm">
      <span>{t("sessions.filter.tag")}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded px-2 py-1"
      >
        <option value="">{t("sessions.filter.all")}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}
