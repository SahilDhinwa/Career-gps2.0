import "server-only";

import { randomUUID } from "node:crypto";

export type LogLevel = "info" | "warn" | "error";

export function requestId(request: Request): string {
  return request.headers.get("x-request-id")?.slice(0, 128) || randomUUID();
}

export function logServerEvent(
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {},
): void {
  const safe = Object.fromEntries(Object.entries(fields).filter(([key]) =>
    !/email|token|cookie|signature|secret|rawBody|password/i.test(key),
  ));
  const record = { timestamp: new Date().toISOString(), level, event, ...safe };
  const output = JSON.stringify(record);
  if (level === "error") console.error(output);
  else if (level === "warn") console.warn(output);
  else console.info(output);
}
