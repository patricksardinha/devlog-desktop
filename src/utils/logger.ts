type LogLevel = "debug" | "info" | "warn" | "error";

const isDev = import.meta.env.DEV;

function emit(level: LogLevel, scope: string, args: unknown[]): void {
  const prefix = `[${scope}]`;
  switch (level) {
    case "debug":
      if (isDev) console.debug(prefix, ...args);
      break;
    case "info":
      console.info(prefix, ...args);
      break;
    case "warn":
      console.warn(prefix, ...args);
      break;
    case "error":
      console.error(prefix, ...args);
      break;
  }
}

export interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

/**
 * Returns a scoped logger. Always use this — no raw `console.*` calls in
 * application code (this file is the single exception).
 */
export function createLogger(scope: string): Logger {
  return {
    debug: (...a) => emit("debug", scope, a),
    info: (...a) => emit("info", scope, a),
    warn: (...a) => emit("warn", scope, a),
    error: (...a) => emit("error", scope, a),
  };
}
