import { Level, LogPayload, LogResponse, LoggerConfig, Package, Stack } from "./types";

let _config: LoggerConfig | null = null;

export function initLogger(config: LoggerConfig): void {
  _config = { baseUrl: "", silent: false, ...config };
}

export async function Log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<LogResponse | null> {
  if (!_config) return null;

  const payload: LogPayload = { stack, level, package: pkg, message };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch("/evaluation-service/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${_config.authToken}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    if (!response.ok) return null;

    const data: LogResponse = await response.json();
    if (!_config.silent) {
      console.debug(`[Log] ✓ ${data.logID} | [${stack}][${level}][${pkg}] ${message}`);
    }
    return data;
  } catch {
    clearTimeout(timeout);
    return null;
  }
}