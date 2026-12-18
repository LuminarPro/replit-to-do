import { emailAddress, readJson, reply, sign, type Database, type Bindings } from "./config.ts";
import { configuredMailer, type Mailer } from "./email.ts";

const DAY = 86400000;
const OTP_LIFETIME = 24 * 60 * 60 * 1000;
const SESSION_LIFETIME_DAYS = 400;
const SESSION_MAX_AGE = SESSION_LIFETIME_DAYS * 24 * 60 * 60;
const COOKIE = "__Host-tod_session";
const COOKIE_OPTIONS = "Secure; HttpOnly; SameSite=Lax; Path=/";
const active = "p.status='paid' AND (p.expires_at IS NULL OR p.expires_at>?)";
type Background = (task: Promise<void>) => void;

function cookie(request: Request) {
  const pair = request.headers
    .get("cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(COOKIE + "="));
  const token = pair?.slice(COOKIE.length + 1);
  return token && /^[0-9a-f-]{72}$/.test(token) ? token : null;
}

export async function sessionAllowed(request: Request, db: Database, key: string) {
  const token = cookie(request);
  if (!token) return false;
  const now = Date.now();
  const row = await db
    .prepare(
      `SELECT 1 FROM sessions s JOIN purchases p ON s.email=p.email
    WHERE s.digest=? AND s.expires_at>? AND ${active} LIMIT 1`,
    )
    .bind(await sign(key, token), now, now)
    .first();
  return !!row;
}

export async function logout(request: Request, env: Bindings) {
  const token = cookie(request);
  if (token && env.SESSION_SECRET && env.DB) {
    await env.DB.prepare("DELETE FROM sessions WHERE digest=?")
      .bind(await sign(env.SESSION_SECRET, token))
      .run();
  }
  return reply(303, {
    location: "/entrar",
    "set-cookie": COOKIE + "=; Max-Age=0; " + COOKIE_OPTIONS,
  });
}

// Reserve a slot atomically, including concurrent requests. Never log personal identifiers.
export async function reserve(db: Database, scope: string, limit: number, interval: number) {
  const now = Date.now();
  const row = await db
    .prepare(
      `INSERT INTO usage_counters(scope,hits,expires_at) VALUES(?,1,?)
    ON CONFLICT(scope) DO UPDATE SET
      hits=CASE WHEN expires_at<=? THEN 1 ELSE hits+1 END,
      expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END
    WHERE expires_at<=? OR hits<? RETURNING hits`,
    )
    .bind(scope, now + interval, now, now, now, limit)
    .first<{ hits: number }>();
  return row?.hits ?? 0;
}

function randomCode() {
  const n = new Uint32Array(1);
  do {
    crypto.getRandomValues(n);
  } while (n[0]! >= 4294000000);
  return String(n[0]! % 1000000).padStart(6, "0");
}

async function issue(db: Database, email: string, key: string, send: Mailer) {
  const now = Date.now();
  const grant = await db
    .prepare(`SELECT 1 FROM purchases p WHERE p.email=? AND ${active} LIMIT 1`)
    .bind(email, now)
    .first();
  if (!grant) return;
  const code = randomCode();
  const digest = await sign(key, "otp:" + email + ":" + code);
  const reserved = await db
    .prepare(
      `INSERT INTO login_codes(email,digest,issued_at,expires_at) VALUES(?,?,?,?)
    ON CONFLICT(email) DO UPDATE SET digest=excluded.digest,issued_at=excluded.issued_at,
      expires_at=excluded.expires_at,attempts=0 WHERE issued_at<=? RETURNING issued_at`,
    )
    .bind(email, digest, now, now + OTP_LIFETIME, now - 60000)
    .first();
  if (!reserved) return;
  try {
    const count = await reserve(db, "mail:" + Math.floor(now / DAY), 285, 2 * DAY);
    if (!count) throw new Error("Cota local");
    if ([210, 255, 285].includes(count)) console.warn("Caixa TOD: envios reservados no dia", count);
    await send(email, code);
  } catch {
    await db
      .prepare("DELETE FROM login_codes WHERE email=? AND digest=?")
      .bind(email, digest)
      .run();
    throw new Error("Envio indisponível");
  }
}

async function verify(db: Database, email: string, code: string, key: string, sessionKey: string) {
  const now = Date.now();
  const digest = await sign(key, "otp:" + email + ":" + code);
  // A correct attempt exhausts the code in the same statement. No read-then-delete race.
  const valid = await db
    .prepare(
      `UPDATE login_codes SET attempts=CASE WHEN digest=? THEN 5 ELSE attempts+1 END
    WHERE email=? AND expires_at>? AND attempts<5 RETURNING digest=? AS matched`,
    )
    .bind(digest, email, now, digest)
    .first<{ matched: number }>();
  if (valid?.matched !== 1) {
    const current = await db
      .prepare("SELECT expires_at FROM login_codes WHERE email=?")
      .bind(email)
      .first<{ expires_at: number }>();
    return current && current.expires_at <= now ? reply(410) : reply(401);
  }
  const token = crypto.randomUUID() + crypto.randomUUID();
  const session = await db
    .prepare(
      `INSERT INTO sessions(digest,email,expires_at)
    SELECT ?,p.email,? FROM purchases p WHERE p.email=? AND ${active} LIMIT 1 RETURNING expires_at`,
    )
    .bind(await sign(sessionKey, token), now + SESSION_LIFETIME_DAYS * DAY, email, now)
    .first();
  if (!session) return reply(401);
  return reply(204, {
    "set-cookie": COOKIE + "=" + token + "; Max-Age=" + SESSION_MAX_AGE + "; " + COOKIE_OPTIONS,
  });
}

async function cleanup(db: Database) {
  for (const table of ["sessions", "login_codes", "usage_counters"]) {
    await db
      .prepare(
        `DELETE FROM ${table} WHERE rowid IN (SELECT rowid FROM ${table} WHERE expires_at<=? LIMIT 100)`,
      )
      .bind(Date.now())
      .run();
  }
}

export async function login(
  request: Request,
  env: Bindings,
  db: Database,
  checking: boolean,
  background?: Background,
) {
  const key = env.OTP_SECRET;
  const sessionKey = env.SESSION_SECRET;
  const send = configuredMailer(env);
  if (
    !key ||
    key.length < 32 ||
    !sessionKey ||
    sessionKey.length < 32 ||
    key === sessionKey ||
    !send
  )
    return reply(503);
  const data = await readJson(request, 2048);
  const email = emailAddress(data?.["email"]);
  if (!email) return reply(400);
  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  const scope = (checking ? "verify:" : "request:") + (await sign(key, "ip:" + ip));
  if (!(await reserve(db, scope, checking ? 40 : 20, 600000))) return reply(429);
  if (checking) {
    const code = data?.["code"];
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) return reply(400);
    return verify(db, email, code, key, sessionKey);
  }

  if (!(await reserve(db, "address:" + (await sign(key, email)), 5, 3600000))) return reply(202);
  // Report global unavailability equally to all visitors, without disclosing purchases.
  const quota = await db
    .prepare("SELECT hits FROM usage_counters WHERE scope=?")
    .bind("mail:" + Math.floor(Date.now() / DAY))
    .first<{ hits: number }>();
  if (quota && quota.hits >= 285) return reply(503);
  const task = issue(db, email, key, send).catch(() =>
    console.error("Caixa TOD: falha ao emitir código"),
  );
  const maintenance = reserve(db, "cleanup", 1, 900000)
    .then((slot) => (slot ? cleanup(db) : undefined))
    .catch(() => console.error("Caixa TOD: falha na limpeza"));
  const work = Promise.all([task, maintenance]).then(() => undefined);
  if (background) background(work);
  else await work;
  return reply(202);
}
