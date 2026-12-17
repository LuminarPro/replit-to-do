import homologation, { handlePrivateFile } from "../../homologation-work/worker-entry.mjs";
import { policy, reply, sign, type Bindings } from "./config.ts";
import { login, logout, reserve, sessionAllowed } from "./login.ts";
import { wiapy } from "./wiapy.ts";

function publicPath(path: string) {
  return (
    path === "/entrar" ||
    path === "/favicon.ico" ||
    path === "/robots.txt" ||
    path === "/assets" ||
    path.startsWith("/assets/") ||
    path.startsWith("/interface-art/")
  );
}

function waitContext(value: unknown) {
  const context = value as { waitUntil?: (task: Promise<void>) => void } | undefined;
  return context?.waitUntil?.bind(context);
}

// A null result delegates to the existing TanStack app. Errors must fail closed.
export async function gate(
  request: Request,
  bindings: unknown,
  ctx: unknown,
): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname;
  const env = (bindings ?? {}) as Bindings;
  const db = env.DB;
  const enabled = env.COMMERCIAL_ACCESS === "enabled";
  const post = request.method === "POST";
  const sameOrigin = request.headers.get("origin") === url.origin;
  if (path === "/homologacao" || path.startsWith("/homologacao/")) {
    if (path === "/homologacao" && post && db && enabled && env.OTP_SECRET) {
      const ip = request.headers.get("cf-connecting-ip") ?? "local";
      if (!(await reserve(db, "test:" + (await sign(env.OTP_SECRET, ip)), 10, 600000)))
        return reply(429);
    }
    return homologation.fetch(request, bindings, ctx);
  }
  if (path === "/api/acesso/sair") {
    if (!post || !sameOrigin) return reply(403);
    const result = await logout(request, env);
    result.headers.append(
      "set-cookie",
      "tod_homologacao=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict",
    );
    return result;
  }
  if (path === "/api/webhooks/wiapy") {
    if (!post) return reply(405, { allow: "POST" });
    if (!enabled || !db) return reply(503);
    return wiapy(request, env, db);
  }
  const configured = enabled && db && policy(env);
  if (path === "/api/acesso/codigo" || path === "/api/acesso/validar") {
    if (!post) return reply(405, { allow: "POST" });
    if (!sameOrigin) return reply(403);
    if (!configured || !db) return reply(503);
    return login(request, env, db, path.endsWith("/validar"), waitContext(ctx));
  }
  if (publicPath(path) && path !== "/entrar") return null;
  const test = await homologation.isAuthenticated(request, bindings);
  const allowed =
    test ||
    (configured &&
      db &&
      env.SESSION_SECRET &&
      env.SESSION_SECRET.length >= 32 &&
      (await sessionAllowed(request, db, env.SESSION_SECRET)));
  if (path === "/entrar") return allowed ? reply(303, { location: "/" }) : null;
  if (path === "/api/documentos") {
    if (!allowed) return reply(401);
    if (!["GET", "HEAD"].includes(request.method)) return reply(405, { allow: "GET, HEAD" });
    return handlePrivateFile(request, bindings, url);
  }
  if (path.startsWith("/api/")) return reply(404);
  return allowed ? null : reply(303, { location: "/entrar" });
}
