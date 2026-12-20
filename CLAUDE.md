# CLAUDE.md: Omairemi

## What this is
Timesheet app for Iane (nanny of Maire and Remi). Iane logs shifts and receipts; the employers Mika and Annina see everything read-only through private links, send shift requests, and Mika marks salary and receipts paid. University assignment ("AI in Expert Work", Vibe Coding), final delivery in December 2026.

Source of truth: `index.html` + `css/` + `js/` (the app, no build step), `sql/` (database setup), `PRD.md` (requirements), `docs/STATUS.md` (where we are), `docs/DECISIONS.md` (why).

## Who Iane is and how to work with her
- No coding knowledge. Walk her through every step by hand. Claude writes all code.
- Minimum text in replies. Add text only when instructions differ or something is doubtful.
- Numbers use a comma as decimal separator (1 240,00 €). Dates dd.mm.yyyy, 24-hour times.
- Decisions: one per question, recommended option first, say what each choice changes.
- Flow: plan, approve, build, verify. Never build before the plan is approved.
- Do not invent: base work on proven code and her existing workflow. Check before assuming.
- Batch changes into one push. Claude commits in `~/Developer/omairemi`; Iane clicks **Push origin** in GitHub Desktop. No more web uploads.
- Cut her testing to the minimum: after each build, say exactly what to test (max 3 checks).
- Employer screens (Mika, Annina) must need the least possible work: few screens, one obvious action, no jargon.
- Keep the human-in-the-loop log: when a decision, correction or wrong assumption happens, add a row to `docs/EVOLUTION.md`.

## Claude works as orchestrator (agreed 24.11.2026)
- Claude plans and splits each step into tasks, gets Iane's approval, then gives building and checking to helper agents.
- Claude checks every helper's work before it reaches Iane.
- Helpers never decide. Decisions, pay rules and design choices go to Iane.
- Iane talks only to Claude: helpers' questions come to her through Claude, one per question, recommended option first.
- Claude keeps STATUS, DECISIONS and EVOLUTION up to date, makes one commit per finished step, and batches Iane's pushes.

## Minimise usage (rule from Iane, 24.11.2026)
- Be conscious of usage in everything; get the most done for the least.
- Use helpers, tools or stronger models whenever they give a better result. Do not avoid them, just choose deliberately (cheapest model that fits).
- When Iane warns that usage is at a premium, cut back hard until she says otherwise.
- Read only what is needed. Do not re-read files or repeat checks. Batch tool calls.
- Keep replies and notes short.

## Safety rules
- Never delete files. Move them to `_to_delete/`.
- Never write secrets (Supabase service_role/secret key, database password, private link tokens) into any file or reply.

## Stack and commands
- Frontend: `index.html` (markup), `css/app.css`, `js/pay.js` (pay engine), `js/demo.js` (demo mode), `js/app.js` (rest); vanilla JS, classic scripts sharing one global scope, CDN libs (supabase-js, jsPDF, JSZip). Bump the `?v=` on the script/link tags when those files change.
- Backend: Supabase (Postgres, Auth, RLS, token-checked security definer functions, storage bucket `receipts`).
- Hosting: GitHub Pages, repo `ianemattos/mairemi-timesheet`. Project folder `~/Developer/omairemi` (outside iCloud; the old iCloud folder is an archive). Live about 2 minutes after Iane pushes; hard refresh Cmd+Shift+R.
- SQL: `sql/setup.sql` is the whole live setup (exported 20.12.2026). After any DB change, re-run `sql/export-schema.sql` in Supabase and replace setup.sql.
- Checks: `tests/run-selftest.sh` (or open `selftest.html` on the site). "Done" = selftest prints PASS and Iane's listed checks pass.

## Pay rules (never change without Iane's approval)
Base 15,50 €/h; floor 1 240,00 € for up to 80 h; overtime over 80 h at 15,50 €/h. Premiums from hour 1: evening Mon-Fri 18-22 +15 %, night 22-06 +40 %, Saturday +20 %, Sunday and holidays +100 %. Start rounds down, end rounds up to 15 min. Sick day 3,0 h on Mon, Tue, Wed, Fri. Future shifts excluded from totals.

## File map
- `index.html` page; `css/app.css` styles; `js/pay.js` pay engine (selftest loads it); `js/demo.js` demo mode; `js/app.js` app; `apple-touch-icon.png` icon; `sql/` DB; `docs/` notes
- `PRD.md`, `ARCHITECTURE.md`, `TASKS.md`, `ROADMAP.md`, `LINKS.md`
- `docs/STATUS.md`, `docs/DECISIONS.md`, `docs/EVOLUTION.md`

## End of every session
1. Update `docs/STATUS.md` and `docs/DECISIONS.md`, add rows to `docs/EVOLUTION.md`.
2. Commit with a clear message (one commit per finished step).
3. Tell Iane in two lines what changed and to click Push origin in GitHub Desktop.
