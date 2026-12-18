import {
  emailAddress,
  policy,
  readJson,
  reply,
  validId,
  type Bindings,
  type Database,
} from "./config.ts";

async function authenticated(request: Request, secret: string) {
  const provided = request.headers.get("authorization");
  if (!provided || provided.length > 1024) return false;
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all(
    [provided, secret].map(
      async (value) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))),
    ),
  );
  let mismatch = 0;
  for (let i = 0; i < 32; i++) mismatch |= left![i]! ^ right![i]!;
  return mismatch === 0;
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

// One-way state transitions keyed by provider + payment ID. Never resurrect a reversal.
export async function wiapy(request: Request, env: Bindings, db: Database) {
  const token = env.WIAPY_WEBHOOK_TOKEN;
  if (!token?.trim()) return reply(503);
  if (!(await authenticated(request, token))) return reply(401);
  const data = await readJson(request, 65536);
  if (!data) return reply(400);
  if (data["payment"] === null) return reply(204);
  const payment = record(data["payment"]);
  const id = payment["id"];
  const status = payment["status"];
  if (!validId(id) || typeof status !== "string") return reply(400);

  // Reversals need only the authenticated payment ID, even if product fields are missing.
  if (status === "refunded" || status === "chargedback") {
    await db
      .prepare(
        `INSERT INTO purchases(provider,payment_id,status) VALUES('wiapy',?,?)
      ON CONFLICT(provider,payment_id) DO UPDATE SET status=excluded.status
      WHERE purchases.status='paid'`,
      )
      .bind(id, status)
      .run();
    return reply(204);
  }
  if (status !== "paid") return reply(204);
  const mapping = policy(env);
  if (!mapping) return reply(503);
  const checkout = record(data["checkout"])["id"];
  if (!validId(checkout)) return reply(400);
  const product = mapping.checkouts.get(checkout);
  if (!product) return reply(204);
  const products = data["products"];
  if (!Array.isArray(products) || !products.some((item) => record(item)["id"] === product))
    return reply(422);
  const email = emailAddress(record(data["customer"])["email"]);
  const updated = payment["dt_update"];
  if (
    !email ||
    typeof updated !== "string" ||
    !/^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:\d\d)$/.test(updated)
  )
    return reply(422);
  const at = Date.parse(updated);
  if (!Number.isFinite(at) || at > Date.now() + 300000) return reply(422);
  const until = mapping.days === null ? null : at + mapping.days * 86400000;
  if (until !== null && !Number.isSafeInteger(until)) return reply(422);
  await db
    .prepare(
      `INSERT INTO purchases(provider,payment_id,status,email,checkout_id,product_id,granted_at,expires_at)
    VALUES ('wiapy',?,'paid',?,?,?,?,?) ON CONFLICT(provider,payment_id) DO NOTHING`,
    )
    .bind(id, email, checkout, product, at, until)
    .run();
  return reply(204);
}
