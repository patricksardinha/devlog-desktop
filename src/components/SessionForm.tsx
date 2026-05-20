import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { createSession } from "../services/sessionService";
import { generateEmbedding } from "../services/ollamaService";
import { useOllamaStatus } from "../hooks/useOllamaStatus";
import { createLogger } from "../utils/logger";
import type { Session } from "../types/session";

const log = createLogger("ui");

interface SessionFormProps {
  onCreated: (session: Session) => void;
}

export function SessionForm({ onCreated }: SessionFormProps) {
  const { t } = useTranslation();
  const { available: ollamaUp } = useOllamaStatus();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(30);
  const [description, setDescription] = useState("");
  const [blockers, setBlockers] = useState("");
  const [projectTag, setProjectTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setJustSaved(false);
    try {
      let embedding: number[] | null = null;
      if (ollamaUp) {
        try {
          const embedSource = `${title}\n${description}\n${blockers}`;
          embedding = await generateEmbedding(embedSource);
        } catch (err) {
          log.warn("embedding failed, saving without", err);
          embedding = null;
        }
      }
      const saved = await createSession({
        title: title.trim(),
        durationMinutes: Number(duration) || 0,
        description: description.trim(),
        blockers: blockers.trim(),
        projectTag: projectTag.trim(),
        embedding,
      });
      onCreated(saved);
      setTitle("");
      setDescription("");
      setBlockers("");
      setProjectTag("");
      setDuration(30);
      setJustSaved(true);
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded px-3 py-2 text-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h2 className="text-lg font-semibold">{t("sessions.newHeading")}</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <label className="md:col-span-2 block">
          <span className="block text-sm mb-1">{t("sessions.fields.title")}</span>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("sessions.fields.titlePlaceholder")}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="block text-sm mb-1">{t("sessions.fields.duration")}</span>
          <input
            type="number"
            min={0}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-sm mb-1">{t("sessions.fields.description")}</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("sessions.fields.descriptionPlaceholder")}
          rows={3}
          className={fieldClass}
        />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-sm mb-1">{t("sessions.fields.blockers")}</span>
          <input
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            placeholder={t("sessions.fields.blockersPlaceholder")}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="block text-sm mb-1">{t("sessions.fields.tag")}</span>
          <input
            value={projectTag}
            onChange={(e) => setProjectTag(e.target.value)}
            placeholder={t("sessions.fields.tagPlaceholder")}
            className={fieldClass}
          />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving || !title.trim()}
          className="bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 rounded px-4 py-2 text-sm disabled:opacity-50"
        >
          {saving ? t("sessions.actions.saving") : t("sessions.actions.save")}
        </button>
        {justSaved ? (
          <span className="text-sm text-emerald-600 dark:text-emerald-400">
            {t("sessions.actions.saved")}
          </span>
        ) : null}
      </div>
    </form>
  );
}
