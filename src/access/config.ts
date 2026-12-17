// Server only. Keep the database interface narrow for SQLite integration tests.
export interface Statement {
  bind(...args: (string | number | null)[]): Statement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
}
export interface Bindings {
  DB?: Database;
  COMMERCIAL_ACCESS?: string;
  WIAPY_COMPLETE_CHECKOUTS?: string;
  WIAPY_WEBHOOK_TOKEN?: string;
  ACCESS_VALIDITY?: string;
  EMAIL_PROVIDER?: string;
  EMAIL_FROM?: string;
  BREVO_API_KEY?: string;
  OTP_SECRET?: string;
  SESSION_SECRET?: string;
}

export function emailAddress(value: unknown) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return normalized.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(normalized)
    ? normalized
    : null;
}

export function policy(env: Bindings) {
  // Both Plano Completo checkouts grant lifetime access. Login sessions expire separately.
  const validity = env.ACCESS_VALIDITY ?? "unlimited";
  if (!validity) return null;
  const days = validity === "unlimited" ? null : Number(validity);
  if (days !== null && (!/^[1-9]\d*$/.test(validity) || !Number.isSafeInteger(days * 86400000)))
    return null;

  try {
    const pairs: unknown = JSON.parse(env.WIAPY_COMPLETE_CHECKOUTS ?? "");
    if (!Array.isArray(pairs) || pairs.length !== 2) return null;
    const checkouts = new Map<string, string>();
    for (const pair of pairs) {
      if (!validId(pair?.checkoutId) || !validId(pair?.productId)) return null;
      checkouts.set(pair.checkoutId, pair.productId);
    }
    return checkouts.size === 2 ? { checkouts, days } : null;
  } catch {
    return null;
  }
}

export function validId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
}

const encoder = new TextEncoder();
export async function sign(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function reply(status: number, headers: Record<string, string> = {}) {
  return new Response(null, {
    status,
    headers: { "cache-control": "private, no-store", ...headers },
  });
}

export async function readJson(
  request: Request,
  maximum: number,
): Promise<Record<string, unknown> | null> {
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
      "application/json" ||
    !request.body
  )
    return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maximum) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    const data = JSON.parse(text + decoder.decode());
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
