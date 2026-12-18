// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// Keep the private bucket binding in generated Wrangler config so Git-triggered deployments
// retain the same protected R2 storage binding configured for caixatod.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Build-time opt-in only. Never provision an implicit database during a deploy.
const databaseId = process.env["CAIXATOD_D1_ID"];
if (databaseId && !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(databaseId)) {
  throw new Error("CAIXATOD_D1_ID inválido");
}

export default defineConfig({
  nitro: {
    cloudflare: {
      wrangler: {
        r2_buckets: [{ binding: "PRIVATE_FILES", bucket_name: "caixa-tod-private" }],
        name: "caixatod",
        observability: {
          enabled: true,
          logs: {
            enabled: true,
            head_sampling_rate: 1,
            invocation_logs: true,
            persist: true,
          },
          traces: { enabled: false },
        },
        vars: {
          COMMERCIAL_ACCESS: "enabled",
          ACCESS_VALIDITY: "unlimited",
          EMAIL_PROVIDER: "brevo",
          EMAIL_FROM: "acesso@luminarpro.online",
          WIAPY_COMPLETE_CHECKOUTS: JSON.stringify([
            {
              checkoutId: "6b1eea548e5ac86a66385a69",
              productId: "6b1ee76f89fd16daefc5ec0a",
            },
            {
              checkoutId: "6b209278d7ccec9ebafac977",
              productId: "6b1ee76f89fd16daefc5ec0a",
            },
          ]),
        },
        ...(databaseId
          ? {
              keep_vars: true,
              d1_databases: [
                { binding: "DB", database_id: databaseId, database_name: "caixatod-access" },
              ],
            }
          : {}),
      },
    },
  } as never,
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
