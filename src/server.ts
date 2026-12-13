import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import homologationWorkerEntry from "../homologation-work/worker-entry.mjs";

const homologationWorker = homologationWorkerEntry as typeof homologationWorkerEntry & {
  isAuthenticated(request: Request, env: unknown): Promise<boolean>;
};

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function isPublicAssetPath(pathname: string): boolean {
  return pathname === "/entrar"
    || pathname === "/favicon.ico"
    || pathname === "/robots.txt"
    || pathname === "/assets"
    || pathname.startsWith("/assets/")
    || pathname.startsWith("/interface-art/");
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const pathname = new URL(request.url).pathname;
      const candidate = env && typeof env === "object" ? env as Record<string, unknown> : undefined;
      const hasHomologationBindings = candidate
        && "HOMOLOGATION_PASSWORD" in candidate
        && "HOMOLOGATION_SIGNING_KEY" in candidate
        && "PRIVATE_FILES" in candidate;
      // Nitro invokes this entry with Request only. Read runtime bindings from its request context.
      const requestRuntime = request as Request & {
        runtime?: { cloudflare?: { env?: unknown } };
      };
      const runtimeEnv = hasHomologationBindings ? candidate : requestRuntime.runtime?.cloudflare?.env;

      if (pathname === "/homologacao" || pathname.startsWith("/homologacao/")) {
        return await homologationWorker.fetch(request, runtimeEnv, ctx);
      }
      if (!isPublicAssetPath(pathname) && !(await homologationWorker.isAuthenticated(request, runtimeEnv))) {
        return new Response(null, {
          status: 303,
          headers: { location: "/entrar", "cache-control": "private, no-store" },
        });
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
