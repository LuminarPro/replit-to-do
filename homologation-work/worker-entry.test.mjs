import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker-entry.mjs";

const secretEnv = {
  HOMOLOGATION_PASSWORD: "local-test-password",
  HOMOLOGATION_SIGNING_KEY: "local-test-signing-key-at-least-32-bytes",
};

function objectFrom(bytes) {
  const body = Uint8Array.from(bytes);
  return {
    size: body.byteLength,
    body: new ReadableStream({ start(controller) { controller.enqueue(body); controller.close(); } }),
    writeHttpMetadata(headers) { headers.set("etag", '"local-test"'); },
  };
}

function makeBucket(bytes) {
  const calls = [];
  return {
    calls,
    async get(key, options) {
      calls.push({ key, options });
      const all = Uint8Array.from(bytes);
      if (!options?.range) return objectFrom(all);
      const { offset, length } = options.range;
      return objectFrom(all.slice(offset, offset + length));
    },
  };
}

async function login(env) {
  const body = new URLSearchParams({ password: env.HOMOLOGATION_PASSWORD });
  const response = await worker.fetch(new Request("https://caixatod.example/homologacao", {
    method: "POST",
    headers: { origin: "https://caixatod.example", "content-type": "application/x-www-form-urlencoded" },
    body,
  }), env, {});
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/");
  return response.headers.get("set-cookie").split(";")[0];
}

test("homologation is unavailable until its secrets and private bucket are configured", async () => {
  const response = await worker.fetch(new Request("https://caixatod.example/homologacao"), {}, {});
  assert.equal(response.status, 503);
});

test("the library requires a valid signed session", async () => {
  const env = { ...secretEnv, PRIVATE_FILES: makeBucket("%PDF-test") };
  const anonymous = await worker.fetch(new Request("https://caixatod.example/homologacao"), env, {});
  assert.equal(anonymous.status, 200);
  assert.match(await anonymous.text(), /Senha de acesso/);
  const file = await worker.fetch(new Request("https://caixatod.example/homologacao/arquivo?ref=pdf%2FREC-01%2Fresource"), env, {});
  assert.equal(file.status, 200);
  assert.match(await file.text(), /Senha de acesso/);
});

test("valid login grants private PDF access and supports byte ranges", async () => {
  const bytes = new TextEncoder().encode("%PDF-123456789");
  const bucket = makeBucket(bytes);
  const env = { ...secretEnv, PRIVATE_FILES: bucket };
  const cookie = await login(env);
  assert.match(cookie, /^tod_homologacao=/);

  const library = await worker.fetch(new Request("https://caixatod.example/homologacao", { headers: { cookie } }), env, {});
  assert.equal(library.status, 303);
  assert.equal(library.headers.get("location"), "/");

  const response = await worker.fetch(new Request("https://caixatod.example/homologacao/arquivo?ref=pdf%2FREC-01%2Fresource", {
    headers: { cookie, range: "bytes=5-9" },
  }), env, {});
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), `bytes 5-9/${bytes.length}`);
  assert.equal(await response.text(), "12345");
  assert.equal(bucket.calls.length, 2);

  const noSession = await worker.fetch(new Request("https://caixatod.example/homologacao/arquivo?ref=pdf%2FREC-01%2Fresource"), env, {});
  assert.equal(noSession.status, 200);
  assert.match(await noSession.text(), /Senha de acesso/);
});

test("login rejects an incorrect password and cross-origin posts", async () => {
  const env = { ...secretEnv, PRIVATE_FILES: makeBucket("%PDF-test") };
  const wrong = await worker.fetch(new Request("https://caixatod.example/homologacao", {
    method: "POST", headers: { origin: "https://caixatod.example", "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: "wrong" }),
  }), env, {});
  assert.equal(wrong.status, 401);
  const crossOrigin = await worker.fetch(new Request("https://caixatod.example/homologacao", {
    method: "POST", headers: { origin: "https://attacker.example", "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: secretEnv.HOMOLOGATION_PASSWORD }),
  }), env, {});
  assert.equal(crossOrigin.status, 403);
});

