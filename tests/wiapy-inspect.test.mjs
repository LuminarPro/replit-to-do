import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { listenLocal } from "../tools/wiapy-inspect.mjs";
import { policy } from "../src/access/config.ts";

const draft = readFileSync(new URL("../config/wiapy-completo.json", import.meta.url), "utf8");

test("produtos do painel não são presumidos como IDs de checkout", () => {
  const offers = JSON.parse(draft);
  assert.equal(new Set(offers.map((x) => x.productId)).size, 2);
  assert.ok(offers.every((x) => x.checkoutId === null));
  assert.equal(policy({ WIAPY_COMPLETE_CHECKOUTS: draft }), null);
});

test("diagnóstico local separa as ofertas e descarta dados alheios aos IDs", async (t) => {
  const received = [];
  const server = listenLocal((summary) => received.push(summary));
  t.after(() => server.close());
  await once(server, "listening");
  assert.equal(server.address().address, "127.0.0.1");
  const post = (route, body, headers = {}) =>
    fetch("http://127.0.0.1:" + server.address().port + "/" + route, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  for (const [i, offer] of JSON.parse(draft).entries()) {
    const route = ["completo", "promocao"][i];
    const result = await post(route, {
      products: [{ id: offer.productId, title: "omitido" }],
      customer: { email: "teste@example.invalid" },
      payment: { status: "paid" },
    });
    assert.equal(result.status, 204);
    assert.deepEqual(received[i], {
      simulation: route,
      checkoutId: null,
      productIds: [offer.productId],
    });
  }
  assert.equal((await post("completo", { checkout: { id: "inválido" } })).status, 204);
  assert.deepEqual(received[2], { simulation: "completo", checkoutId: null, productIds: null });
  assert.equal((await post("promocao", {}, { authorization: "invalid" })).status, 403);
  assert.equal((await post("api/webhooks/wiapy", {})).status, 404);
  assert.equal(received.length, 3);
});
