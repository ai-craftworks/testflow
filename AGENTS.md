# AGENTS.md

TestFlow is a self-hosted test case management app: Node.js + Express + Handlebars server-side rendering, with a vanilla-JS frontend. No build step, no tests, no authentication.

## Commands

```bash
npm install
npm start          # src/app.js — initialises DB, then serves on PORT (default 3000)
npm run dev        # nodemon
npm run reset-db   # DESTRUCTIVE: deletes data/testflow.db and recreates the schema
npm run seed       # demo data; only works on an empty DB (run reset-db first)
```

- There is no test, lint, typecheck or build script. Verify changes by starting the server and exercising the affected route/view; restart to confirm DB writes persisted.
- `npm run init-db` is effectively a no-op: `src/utils/initDb.js` is only a re-export shim; `npm start` does the initialization.
- `PORT=8080 npm start` overrides the port.

## Data layer (read this before touching the DB)

- The DB layer and full schema live in `src/utils/db.js`. It uses **sql.js** (SQLite compiled to WASM), *not* `better-sqlite3` — `development.md` is stale on that point.
- `getDb()` loads a fresh copy of `data/testflow.db`; `db.close()` writes the whole file back **only if the handle was mutated**. Every route must call `db.close()` on every path, including early returns, or the write is lost.
- Connections are short-lived per request. Do not cache a handle or add a connection pool; concurrent writers can clobber each other because persistence is whole-file.
- An insert that needs its new id must use `.get(...)` with `RETURNING id`; `.run()` returns nothing:
  ```js
  const { id } = db.prepare('INSERT INTO test_runs (...) VALUES (...) RETURNING id').get(args);
  ```
- Query params accept either positional args or a single array.
- Add tables to `SCHEMA` in `src/utils/db.js`; it runs idempotent `CREATE TABLE IF NOT EXISTS` at startup. There is no full migration runner: existing DBs do not get new columns automatically — `initDb()` applies small inline `ALTER TABLE` patches (see the `issues.repository_id` check at the end of `initDb`); extend that pattern for new columns. Otherwise use a one-off script (see `commands.md`) or `npm run reset-db` (data loss).
- `initDb()` swallows per-statement errors, so a broken `SCHEMA` statement fails silently; verify a new table actually exists.
- `data/` and `public/images/uploads/` are gitignored — never commit them.

## Routing and views

- Routers are mounted in `src/app.js`; nested routers use `express.Router({ mergeParams: true })` and resolve the project/repo by slug through a local `ctx(db, projectSlug, repoSlug)` guard (duplicated in each route file, not shared).
- Mutations are **POST only** (`/edit`, `/delete`, `/status`). Don't add PUT/PATCH/DELETE — the UI is plain HTML forms.
- Some POST endpoints double as AJAX: test case create and the run status/note endpoints return JSON when requested (X-Requested-With / Accept), otherwise redirect.
- Templates live in `views/<entity>/`, layout in `views/layouts/main.hbs`, partials auto-register from `views/partials/`. Handlebars helpers are defined in the `helpers` object in `src/app.js`; add new ones there.
- Frontend is vanilla ES2020 with no bundler. Shared behavior is in `public/js/main.js`, but page-specific JS (CodeMirror/Prism init, PDF autoprint) is inline in `.hbs` files — check both when changing frontend behavior.
- Styling is a custom design system: reuse the CSS variables/classes at the top of `public/css/main.css` rather than adding a framework.
- Rich-text editors use **Quill 2** served locally from `public/vendor/quill/` (no CDN). Markup is `views/partials/rich-editor.hbs` (`[data-quill]` editor + hidden input); `public/js/main.js` auto-initialises them, syncs semantic HTML into the hidden input, and handles image/video uploads, paste/drop, and inline note editing. Images upload via `/upload/image` (≤10 MB) and videos via `/upload/video` (≤200 MB) into `public/images/uploads/`.
- "PDF export" is just an HTML print view (there is no PDF library): `/runs/:id/pdf` and `/cases/export/pdf` (supports `?scope=all` or `?scope=selected&ids=1&ids=2`), both with `?autoprint=1` support.

## Settings, themes and typography

- `/settings` is rendered by `src/routes/settings.js` + `views/settings.hbs`; behavior lives in `public/js/settings.js`.
- `public/js/themes.js` owns every palette and is loaded in `<head>` so saved preferences apply before first paint. Preferences are per-browser in `localStorage` under `testflow.settings.v1` — they are intentionally not stored in the DB.
- Add a theme by adding a `THEMES` entry with both `variants.light` and `variants.dark` (18 base colors; order documented above `P(...)` in the file). Derived dims, gradients and contrast colors come from `buildVars()`; don't hardcode theme colors in CSS.
- CSS should consume semantic tokens (`--bg`, `--surface`, `--text*`, `--accent*`, `--green`, etc.). For text on colored fills use `--on-accent` / `--on-green` / `--on-red` / … rather than `#fff`.
- Font settings drive `--font`, `--mono`, the root `font-size` and `--code-size`. System font enumeration uses Chromium's Local Font Access API (`queryLocalFonts`) behind the "Scan installed fonts" button, with a curated fallback; it is not available in Firefox/Safari.
- CodeMirror follows the mode via the `testflow:settings` event (`dracula` dark / `eclipse` light).

## Scope notes

- No auth by design — local/trusted use only. Don't expose publicly.
- UI depends on CDN assets (Google Fonts, Bootstrap Icons, CodeMirror, Prism), so features degrade offline.
- Domains present in code but missing from `development.md`: `issues` (repository-scoped via `repository_id`; legacy `repository_id IS NULL` rows remain viewable but are hidden from issue lists and new-run issue linking) + `debug_steps`, linked run issues (`test_run_issues`), linked issue test cases (`test_case_issues`), run-level notes (`test_run_run_notes`), run environment/browser/URL fields, video uploads, and the project-wide runs page. Trust the code over that doc.
- `development.md` is still useful for the schema overview, helper list, and CSS/component conventions.
