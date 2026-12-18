import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, relative, join } from "node:path";
import { Miniflare } from "miniflare";

const root = resolve(import.meta.dirname, "..");
const build = join(root, ".output", "server");
const files = readdirSync(build, { recursive: true }).filter((name) => name.endsWith(".mjs"));
const modules = [
  join(import.meta.dirname, "worker.mjs"),
  ...files.map((name) => join(build, name)),
].map((path) => ({
  type: "ESModule",
  path: relative(root, path).replaceAll("\\", "/"),
  contents: readFileSync(path, "utf8"),
}));

test("staging local sem tráfego, sem eventos e sem dados comerciais", async (t) => {
  let outbound = 0;
  const mf = new Miniflare({
    name: "caixatod-staging",
    host: "127.0.0.1",
    port: 0,
    modulesRoot: root,
    modules,
    compatibilityDate: "2026-07-30",
    compatibilityFlags: ["nodejs_compat"],
    d1Databases: { DB: "caixatod-access-staging" },
    d1Persist: false,
    outboundService() {
      outbound++;
      return new Response(null, { status: 403 });
    },
  });
  t.after(() => mf.dispose());
  const db = await mf.getD1Database("DB");
  // D1 exec splits on newlines. Apply the existing schema statement by statement.
  const schema = readFileSync(join(root, "d1", "0001_access.sql"), "utf8").replace(/^--.*$/gm, "");
  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  await db.batch(statements.map((statement) => db.prepare(statement)));
  const hit = (path, method = "GET") =>
    mf.dispatchFetch("https://staging.invalid" + path, { method, redirect: "manual" });
  const page = await hit("/entrar");
  assert.equal(page.status, 200);
  assert.ok((await page.text()).includes("Receber código"));
  for (const path of ["/", "/recursos", "/homologacao", "/api/documentos"]) {
    assert.equal((await hit(path)).status, 403);
  }
  for (const path of [
    "/api/webhooks/wiapy",
    "/api/acesso/codigo",
    "/api/acesso/validar",
    "/homologacao",
  ]) {
    const result = await hit(path, "POST");
    assert.equal(result.status, 403);
    assert.equal(result.headers.has("set-cookie"), false);
  }
  for (const table of ["purchases", "sessions", "login_codes", "usage_counters"]) {
    const row = await db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).first();
    assert.equal(row.total, 0);
  }
  assert.equal(outbound, 0);
});
