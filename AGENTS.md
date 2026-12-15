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

- Site languages are defined once in `SITE_LANGS`/`DEFAULT_LANG` (src/lib/site-content/server.ts); a right-to-left language renders with `dir="rtl"` server-side, so page HTML keeps a single shared structure.
- Language-switch and internal navigation URLs carry an explicit language; cookie-selected responses are private to prevent cross-language CDN/browser cache reuse.
- Page copy lives as keyed text in `src/site/*.html` (English source) plus `fallback.generated.json`; a text key is the hash of its English source, so changing English copy means regenerating the snapshot with the translation for the new key.
- Inline page scripts must branch on `window.__SITE_LANG__` using the same language codes as `SITE_LANGS`.
- Public pages are static HTML/CSS/JS under `src/site` and `public/`, rendered by `renderSitePage`; keep their markup and stylesheets intact so the imported design stays unchanged.
- Everything a public page loads (pictures, reel videos and posters in `public/reels`, fonts, scripts) is a file in `public/` referenced by a root-relative path; never a `/__l5e/` asset URL. Why: the site is also hosted on Vercel from GitHub, where Lovable asset URLs return 404.
- The admin (`/admin`) keeps the layout of the owner's reference admin: dark top bar with one Save button, a row of section buttons, white square panels; shared class strings live in `src/components/admin/ui.ts`. Why: the owner wants one familiar admin across their sites.
- Admin data and page edits are stored in the browser (`src/lib/admin-store.ts`); the page editor edits the live page in a frame through `public/js/editor.js` and writes texts and pictures only on Save.
