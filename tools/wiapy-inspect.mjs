// Local diagnostics only. No Worker imports, storage, outbound requests or payment handling.
import { createServer } from "node:http";

function id(value) {
  return typeof value === "string" && /^[0-9a-f]{24}$/i.test(value) ? value : null;
}

export function listenLocal(report) {
  const server = createServer({ requestTimeout: 10000 }, async (req, res) => {
    function end(status) {
      res.writeHead(status, { "cache-control": "no-store", connection: "close" });
      res.end();
    }
    if (req.method !== "POST" || !["/completo", "/promocao"].includes(req.url)) return end(404);
    if (req.headers.origin || req.headers.authorization) return end(403);
    if (req.headers["content-type"]?.split(";")[0].trim() !== "application/json") return end(415);
    try {
      let length = 0;
      const chunks = [];
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 65536) return end(413);
        chunks.push(chunk);
      }
      const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!data || typeof data !== "object" || Array.isArray(data)) return end(400);
      report({
        simulation: req.url.slice(1),
        checkoutId: id(data.checkout?.id),
        productIds: Array.isArray(data.products) ? data.products.map((item) => id(item?.id)) : null,
      });
      end(204);
    } catch {
      end(400);
    }
  });
  return server.listen(0, "127.0.0.1");
}

if (import.meta.main) {
  const receiver = listenLocal((result) => console.log(JSON.stringify(result)));
  receiver.once("listening", () => {
    console.log("Simulação local em 127.0.0.1, porta", receiver.address().port);
    setTimeout(() => receiver.close(), 10 * 60 * 1000).unref();
  });
}
