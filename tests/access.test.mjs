import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { gate } from "../src/access/gate.ts";
import { protectedDocumentUrl } from "../src/lib/protected-documents.ts";

const origin = "https://library.example";
const built = process.env.TEST_BUILT_WORKER === "1";
const email = "cliente@example.invalid";
const file = protectedDocumentUrl("REC-01", "resource");
const guide = protectedDocumentUrl("REC-01", "guide", true);
const routes = {
  webhook: "/api/webhooks/wiapy",
  send: "/api/acesso/codigo",
  check: "/api/acesso/validar",
};

function setup(t) {
  const sql = new DatabaseSync(":memory:");
  t.after(() => sql.close());
  sql.exec(readFileSync(new URL("../d1/0001_access.sql", import.meta.url), "utf8"));
  const deliveries = [];
  const reads = [];
  const pairs = [0, 1].map(() => ({
    checkoutId: crypto.randomUUID(),
    productId: crypto.randomUUID(),
  }));
  const env = {
    DB: {
      prepare(query) {
        const s = sql.prepare(query);
        return {
          bind(...values) {
            return {
              first: async () => s.get(...values) ?? null,
              run: async () => s.run(...values),
            };
          },
        };
      },
    },
    PRIVATE_FILES: {
      async get(key, options) {
        reads.push(key);
        const bytes = new TextEncoder().encode("%PDF-test");
        const r = options?.range;
        return {
          size: bytes.length,
          body: r ? bytes.slice(r.offset, r.offset + r.length) : bytes,
          writeHttpMetadata() {},
        };
      },
    },
    COMMERCIAL_ACCESS: "enabled",
    WIAPY_COMPLETE_CHECKOUTS: JSON.stringify(pairs),
    ACCESS_VALIDITY: "unlimited",
    EMAIL_PROVIDER: "brevo",
    EMAIL_FROM: "envio@example.invalid",
    ...Object.fromEntries(
      [
        "HOMOLOGATION_PASSWORD",
        "HOMOLOGATION_SIGNING_KEY",
        "SESSION_SECRET",
        "OTP_SECRET",
        "BREVO_API_KEY",
        "WIAPY_WEBHOOK_TOKEN",
      ].map((k) => [k, crypto.randomUUID()]),
    ),
  };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.brevo.com/v3/smtp/email");
    assert.ok(init.headers["api-key"] === env.BREVO_API_KEY);
    const mail = JSON.parse(init.body);
    assert.equal(mail.to[0].email, email);
    assert.match(mail.textContent, /24 horas/);
    deliveries.push(mail.textContent.match(/\d{6}/)[0]);
    return new Response(null, { status: 201 });
  });
  const call = (path, init = {}) => gate(new Request(origin + path, init), env, {});
  const post = (path, data, headers = {}) =>
    call(path, {
      method: "POST",
      headers: { "content-type": "application/json", origin, ...headers },
      body: JSON.stringify(data),
    });
  const webhook = (data, token = env.WIAPY_WEBHOOK_TOKEN) =>
    post(routes.webhook, data, { authorization: token });
  const paid = (i = 0) => ({
    payment: { id: crypto.randomUUID(), status: "paid", dt_update: new Date().toISOString() },
    customer: { email: email.toUpperCase() },
    checkout: { id: pairs[i].checkoutId },
    products: [{ id: pairs[i].productId }],
  });
  const send = () => post(routes.send, { email });
  const check = (code = deliveries.at(-1)) => post(routes.check, { email, code });
  async function enter() {
    assert.equal((await send()).status, 202);
    assert.ok(deliveries.length);
    const result = await check();
    assert.equal(result.status, 204);
    const cookie = result.headers.get("set-cookie");
    assert.ok(["Secure", "HttpOnly", "SameSite=Lax", "Path=/"].every((x) => cookie.includes(x)));
    assert.ok(cookie.includes("Max-Age=34560000"));
    const session = sql.prepare("SELECT expires_at FROM sessions").get();
    assert.ok(Math.abs(session.expires_at - Date.now() - 400 * 86400000) < 1000);
    return cookie.split(";")[0];
  }
  return { sql, env, pairs, deliveries, reads, call, post, webhook, paid, send, check, enter };
}

if (built)
  test("Worker Nitro gerado recebe webhook e valida o cookie para entregar o PDF", async (t) => {
    const { default: worker } = await import("../.output/server/index.mjs");
    const { env, paid, deliveries } = setup(t);
    const work = [];
    async function hit(path, data, cookie) {
      const headers = { origin, "content-type": "application/json" };
      if (path === routes.webhook) headers.authorization = env.WIAPY_WEBHOOK_TOKEN;
      if (cookie) headers.cookie = cookie;
      const req = new Request(origin + path, {
        headers,
        method: data ? "POST" : "GET",
        body: JSON.stringify(data),
      });
      const r = await worker.fetch(req, env, { waitUntil: (p) => work.push(p) });
      await Promise.all(work.splice(0));
      return r;
    }
    const page = await hit("/entrar");
    assert.equal(page.status, 200);
    assert.ok((await page.text()).includes("Receber código"));
    assert.equal(page.headers.get("referrer-policy"), "no-referrer");
    assert.equal(page.headers.get("x-frame-options"), "DENY");
    assert.match(page.headers.get("content-security-policy"), /frame-ancestors 'none'/);
    assert.equal((await hit(file)).status, 401);
    assert.equal((await hit(routes.webhook, paid())).status, 204);
    assert.equal((await hit(routes.send, { email })).status, 202);
    assert.equal(deliveries.length, 1);
    const login = await hit(routes.check, { email, code: deliveries[0] });
    assert.equal(login.status, 204);
    const cookie = login.headers.get("set-cookie").split(";")[0];
    assert.equal((await hit("/entrar", undefined, cookie)).headers.get("location"), "/");
    const pdf = await hit(file, undefined, cookie);
    assert.equal(pdf.status, 200);
    assert.equal(await pdf.text(), "%PDF-test");
  });

test("reserva diária impede ultrapassar o teto local de e-mails", async (t) => {
  const { paid, webhook, sql, send, deliveries } = setup(t);
  await webhook(paid());
  sql
    .prepare("INSERT INTO usage_counters VALUES(?,285,?)")
    .run("mail:" + Math.floor(Date.now() / 86400000), Date.now() + 86400000);
  assert.equal((await send()).status, 503);
  assert.equal(deliveries.length, 0);
  assert.equal(sql.prepare("SELECT count(*) n FROM login_codes").get().n, 0);
});

test("revogação entre envio e confirmação impede a sessão", async (t) => {
  const { paid, webhook, send, check } = setup(t);
  const order = paid();
  await webhook(order);
  await send();
  order.payment.status = "refunded";
  await webhook(order);
  assert.equal((await check()).status, 401);
});

for (const i of [0, 1])
  test("checkout completo " + (i + 1) + " libera arquivo e guia após código único", async (t) => {
    const { call, paid, webhook, enter, check, reads, post } = setup(t);
    assert.equal((await call("/recursos")).headers.get("location"), "/entrar");
    assert.equal((await call(file)).status, 401);
    assert.equal((await webhook(paid(i))).status, 204);
    assert.equal(reads.length, 0);
    const cookie = await enter();
    assert.equal((await check()).status, 401);
    assert.equal(await call("/recursos", { headers: { cookie } }), null);
    assert.equal(
      (await call("/homologacao/arquivo", { headers: { cookie } })).headers
        .get("content-type")
        .split(";")[0],
      "text/html",
    );
    const pdf = await call(file, { headers: { cookie, range: "bytes=0-3" } });
    assert.equal(pdf.status, 206);
    assert.equal(await pdf.text(), "%PDF");
    assert.match(pdf.headers.get("cache-control"), /no-store/);
    const download = await call(guide, { headers: { cookie } });
    assert.match(download.headers.get("content-disposition"), /^attachment/);
    assert.equal(download.headers.get("content-type"), "application/pdf");
    assert.equal((await call("/api/documentos?ref=unknown", { headers: { cookie } })).status, 404);
    assert.equal((await post("/api/acesso/sair", {}, { cookie })).status, 303);
    assert.equal((await call(file, { headers: { cookie } })).status, 401);
  });

test("ativação, dois pares, regra e Brevo são explícitos", async (t) => {
  const { env, paid, webhook, send, pairs, deliveries } = setup(t);
  for (const [k, v] of [
    ["COMMERCIAL_ACCESS", ""],
    ["DB", undefined],
    ["ACCESS_VALIDITY", ""],
    ["ACCESS_VALIDITY", "0"],
    ["WIAPY_COMPLETE_CHECKOUTS", "[]"],
    ["WIAPY_COMPLETE_CHECKOUTS", JSON.stringify([pairs[0], pairs[0]])],
  ]) {
    const before = env[k];
    env[k] = v;
    assert.equal((await webhook(paid())).status, 503);
    assert.equal((await send()).status, 503);
    env[k] = before;
  }
  await webhook(paid());
  delete env.BREVO_API_KEY;
  assert.equal((await send()).status, 503);
  assert.equal(deliveries.length, 0);
});

test("Básico, produto errado, combinação cruzada, carrinho e pendência não liberam", async (t) => {
  const { paid, pairs, webhook, send, deliveries, sql } = setup(t);
  const basic = paid();
  basic.checkout.id = crypto.randomUUID();
  await webhook(basic);
  for (const id of [crypto.randomUUID(), pairs[1].productId]) {
    const wrong = paid();
    wrong.products = [{ id }];
    assert.equal((await webhook(wrong)).status, 422);
  }
  for (const status of ["unpaid", "credit_card_declined", "unknown"]) {
    const x = paid();
    x.payment.status = status;
    await webhook(x);
  }
  await webhook({ payment: null });
  assert.equal(sql.prepare("SELECT count(*) n FROM purchases").get().n, 0);
  assert.equal((await send()).status, 202);
  assert.equal(deliveries.length, 0);
});

test("token incorreto, JSON inválido e origem externa falham", async (t) => {
  const { call, post, webhook, paid, env, sql } = setup(t);
  assert.equal((await webhook(paid(), "invalid")).status, 401);
  assert.equal(
    (
      await call(routes.webhook, {
        method: "POST",
        headers: { authorization: env.WIAPY_WEBHOOK_TOKEN, "content-type": "application/json" },
        body: "{",
      })
    ).status,
    400,
  );
  assert.equal(
    (await post(routes.send, { email }, { origin: "https://other.example" })).status,
    403,
  );
  assert.equal(sql.prepare("SELECT count(*) n FROM purchases").get().n, 0);
});

for (const status of ["refunded", "chargedback"])
  test(status + " prevalece sobre reentregas, inclusive fora de ordem", async (t) => {
    const { call, webhook, paid, enter, sql } = setup(t);
    const x = paid();
    await webhook(x);
    await webhook(x);
    assert.equal(sql.prepare("SELECT count(*) n FROM purchases").get().n, 1);
    const cookie = await enter();
    const reverse = (y) => webhook({ payment: { id: y.payment.id, status } });
    await reverse(x);
    await reverse(x);
    await webhook(x);
    const late = paid();
    await reverse(late);
    await webhook(late);
    assert.equal((await call(file, { headers: { cookie } })).status, 401);
    assert.equal((await call("/", { headers: { cookie } })).status, 303);
    assert.equal(sql.prepare("SELECT count(*) n FROM purchases WHERE status='paid'").get().n, 0);
  });

test("outra compra ativa preserva o acesso", async (t) => {
  const { webhook, paid, call, enter } = setup(t);
  const first = paid();
  await webhook(first);
  await webhook(paid(1));
  const cookie = await enter();
  first.payment.status = "refunded";
  await webhook(first);
  assert.equal((await call(guide, { headers: { cookie } })).status, 200);
});

test("os dois checkouts do Plano Completo dão acesso vitalício ao mesmo produto", async (t) => {
  const { env, paid, pairs, webhook, sql, send, deliveries } = setup(t);
  delete env.ACCESS_VALIDITY;
  pairs[1].productId = pairs[0].productId;
  env.WIAPY_COMPLETE_CHECKOUTS = JSON.stringify(pairs);
  for (const index of [0, 1]) {
    const order = paid(index);
    order.payment.dt_update = "2000-01-01T00:00:00Z";
    assert.equal((await webhook(order)).status, 204);
  }
  const grants = sql.prepare("SELECT expires_at FROM purchases WHERE status='paid'").all();
  assert.equal(grants.length, 2);
  assert.ok(grants.every((grant) => grant.expires_at === null));
  await send();
  assert.equal(deliveries.length, 1);
});

test("validade comercial expirada não libera código", async (t) => {
  const { paid, env, webhook, deliveries, send } = setup(t);
  env.ACCESS_VALIDITY = "1";
  const x = paid();
  x.payment.dt_update = new Date(Date.now() - 2 * 86400000).toISOString();
  await webhook(x);
  await send();
  assert.equal(deliveries.length, 0);
});

test("expiração, intervalo entre envios e cinco tentativas", async (t) => {
  const { webhook, paid, send, check, deliveries, sql } = setup(t);
  await webhook(paid());
  await send();
  await send();
  assert.equal(deliveries.length, 1);
  const issued = sql.prepare("SELECT issued_at, expires_at FROM login_codes WHERE email=?").get(email);
  assert.equal(issued.expires_at - issued.issued_at, 86400000);
  sql.exec("UPDATE login_codes SET expires_at=0, issued_at=0");
  assert.equal((await check()).status, 410);
  await send();
  const wrong = deliveries.at(-1) === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++) assert.equal((await check(wrong)).status, 401);
  assert.equal((await check()).status, 401);
});

test("duas verificações concorrentes consomem um único código", async (t) => {
  const { webhook, paid, send, check } = setup(t);
  await webhook(paid());
  await send();
  const result = await Promise.all([check(), check()]);
  assert.deepEqual(result.map((x) => x.status).sort(), [204, 401]);
});

test("homologação continua independente sem D1, login e PDF", async (t) => {
  const { env, call } = setup(t);
  delete env.DB;
  delete env.COMMERCIAL_ACCESS;
  const res = await call("/homologacao", {
    method: "POST",
    headers: { origin },
    body: new URLSearchParams({ password: env.HOMOLOGATION_PASSWORD }),
  });
  const cookie = res.headers.get("set-cookie").split(";")[0];
  assert.equal((await call(file, { headers: { cookie } })).status, 200);
  assert.equal((await call(file)).status, 401);
});
