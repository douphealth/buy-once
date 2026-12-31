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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Research data lives in `src/data/research.json` (also served from `public/data/`); pages read it through `src/lib/research.ts` so status mapping and cost math stay in one tested place.
- Subscription prices live in the `plans` list of `research.json` with a source page and the day they were read (`checked`, null = not read again); devices point to them with `plan_id`. Keep the copies in `public/data/` identical.
- Never write that the site has no affiliate links or commissions while `src/monetize.config.ts` holds an Amazon tag.
- Derive category facts, legacy-price uncertainty and directory filters in the research helper; imported summaries must never be presented as source excerpts or claim-level verification.
- Directory state belongs in validated URL search parameters; compare selections are restricted to one category so shared links reproduce buying decisions.
- Pre-optimize shared Radix dialog/slot dependencies alongside the template's React dependencies to avoid late optimizer generations mixing React instances in an open preview.
- Keep homepage motion in scoped CSS with reduced-motion support, and label generated category imagery as illustrative rather than model photography.
