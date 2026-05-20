import { useEffect, useState } from "react";
import { isOllamaAvailable } from "../services/ollamaService";

const POLL_MS = 30_000;

export interface OllamaStatus {
  available: boolean;
  lastCheckedAt: number | null;
}

export function useOllamaStatus(): OllamaStatus {
  const [status, setStatus] = useState<OllamaStatus>({
    available: false,
    lastCheckedAt: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function check() {
      const ok = await isOllamaAvailable();
      if (cancelled) return;
      setStatus({ available: ok, lastCheckedAt: Date.now() });
    }

    void check();
    const id = window.setInterval(() => void check(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return status;
}
