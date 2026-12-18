<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- TOD uses a data-driven member platform: route pages in `src/routes`, shared presentation in `src/components`, and catalog structure in `src/data`. Commercial access and document delivery run through `src/access`, D1 and private R2. Do not add clinical data collection or automated recommendations.

## Code conventions

- Use TypeScript, existing Tailwind v4 tokens and React components. Keep accessible HTML, keyboard focus and reduced-motion support.
- Shared layout and design tokens belong in `src/components` and `src/styles.css`.
- `src/routeTree.gen.ts` is generated. Never edit it manually.
- Public raster assets default to approved/reduced WebP in `public/interface-art`; preserve originals outside public bundles.
- All customer-facing copy is natural Brazilian Portuguese. Do not claim assets or modes are available without explicit approval.
- Never include private patient data, full commercial PDFs/guides/videos, credentials, payment, checkout or persistent clinical data.
