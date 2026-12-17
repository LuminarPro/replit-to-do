// Only loaded in the isolated local workerd instance. No production configuration.
import app from "../.output/server/index.mjs";

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    const refuse = () =>
      new Response(null, {
        status: 403,
        headers: { "cache-control": "no-store" },
      });

    // No event ingestion, password login, code delivery, session creation or private documents.
    if (request.method !== "GET" || path !== "/entrar") return refuse();
    if (!env.DB || Object.keys(env).some((key) => key !== "DB")) return refuse();
    const check = await env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='purchases'",
    ).first();
    if (!check) return refuse();
    return app.fetch(request, { DB: env.DB }, ctx);
  },
};
