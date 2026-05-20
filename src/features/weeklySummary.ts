import { listSessionsBetween } from "../services/sessionService";
import { generateSummary } from "../services/ollamaService";
import type { Session } from "../types/session";
import { createLogger } from "../utils/logger";

const log = createLogger("features");

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function buildWeeklyPrompt(sessions: Session[]): string {
  if (sessions.length === 0) {
    return "No sessions were logged in the last 7 days.";
  }
  const lines = sessions.map((s) => {
    const date = s.createdAt.slice(0, 10);
    const tag = s.projectTag ? ` [${s.projectTag}]` : "";
    const blockers = s.blockers ? ` (blockers: ${s.blockers})` : "";
    return `- ${date}${tag} — ${s.title} (${s.durationMinutes} min)${blockers}\n  ${s.description}`;
  });
  return [
    "You are summarizing a developer's last 7 days of work sessions.",
    "Write a concise weekly recap suitable for a standup or weekly report.",
    "Use plain markdown. Group by theme when natural. Mention blockers if relevant.",
    "",
    "Sessions:",
    ...lines,
  ].join("\n");
}

/** Pulled out so we can stub `now` in tests. */
export function lastSevenDaysRange(now: Date = new Date()): {
  fromIso: string;
  toIso: string;
} {
  const from = new Date(now.getTime() - WEEK_MS);
  return { fromIso: from.toISOString(), toIso: now.toISOString() };
}

export async function generateWeeklySummary(now?: Date): Promise<string> {
  const { fromIso, toIso } = lastSevenDaysRange(now);
  const sessions = await listSessionsBetween(fromIso, toIso);
  log.debug("weekly summary input", sessions.length, "sessions");
  if (sessions.length === 0) return "_No sessions in the last 7 days._";
  const prompt = buildWeeklyPrompt(sessions);
  return generateSummary(prompt);
}
