# STATUS (handover 24.11.2026)

Read first, update last in every session.

## Submission (from Moodle + Vibe_Coding_Assignment V_1.0.pptx)
- Due Tue 08.12.2026 10:30: working solution + presentation (live demo, Q&A). Submit as one of: live demo, GitHub link, ZIP.
- Repo must hold: PRD.md, diagram (PNG/PDF/JPG), TASKS.md, README.md (how to use), code; AGENTS.md optional (CLAUDE.md covers it).
- Lecturer answers 24.11.2026: privacy OK (Iane is fine with it). New: show a proof chain that the idea is hers (see docs/PRESENTATION_NOTES.md). Demo account wanted in case he asks to run it.
- Questions asked: 1. real names/pay public OK or anonymise? 2. GitHub link + live demo enough, or must grader run it? 3. include sql/? 4. slides needed, length?
- Done 24.11.2026: PRD.md rewritten to match the real app, TASKS.md, README.md, diagram.png (+ diagram.svg source), selftest.html (12 checks PASS; tests/run-selftest.sh runs it on the Mac), docs/DEMO.md.
- Demo mode built 24.11.2026: `?demo` / `?demo=mika`, sample data in memory, names shown as Employee/Employer/Employer 2. Tested both views (add, delete, accept, request, mark paid, cancel).
- Screenshots in docs/screenshots (real only, per Iane): spreadsheets, Gemini V1 (empty), GitHub history, selftest. Missing: current app with real data (needs Iane's login in the browser pane).
- CHANGELOG.md built from real GitHub diffs. Live-app screenshots taken (IBAN ones kept in presentation_private/, not in repo).
- Uploaded to GitHub 24.11.2026; Iane checked login, ?demo and selftest PASS on the live site.
- Left for Iane: build the 5 slides from docs/PRESENTATION_NOTES.md; full EVOLUTION log stays in the Claude project (Iane shows it if the lecturer asks); rehearse explaining pay rules, Supabase, Gemini move. Upload in one batch after the lecturer's answers.

## Code status (24.11.2026)
- `index.html` is from GitHub (last upload 11.11.2026). It has receipts but NOT blocked time. A newer version was not found on the Mac.
- `PRD.md`, `ARCHITECTURE.md` come from the 10.11 zip: may be out of date.
- `sql/` is still empty: the SQL files only exist in Supabase.

## Rename (24.11.2026)
- App renamed Omairemi (visible name only; repo/URL unchanged). Upload pending.

## Where things stand
V2 is live: GitHub Pages + Supabase. Iane logs in; Mika and Annina use private links. Phases 0 to 4 built (shifts, requests, calendar feed, blocked time, receipts, payments, PDF). Assignment final date: December 2026.

## Built but needs Iane's final test
- Blocked time (blocks.sql run on 12.11.2026 is unconfirmed: check)
- Receipts: add, edit, paste log, mark paid as Mika, undo
- Receipt photos with zip download

## Before sending links to Mika and Annina
- [ ] Delete test shifts
- [ ] Final test of Receipts
- [ ] Send WhatsApp message and each private link (Annina is abroad, Mika is working)

## Build order (Phase 5, ranked 16.11.2026, none built)
1. Highlight bank holidays on the calendar (all three users)
2. "Mark as paid" for receipts in Iane's view (`mark_receipts_paid` must accept Iane; Mika's button unchanged)
3. Block dates several months ahead (Iane only); also test future months
4. Expected payment date per month, shown as "usually" the 1st of the next month (unconfirmed guess)
5. Lock a paid month against edits
6. Dark view (follows device setting)
7. Paid archive grouped by year
8. Notifications (parked: setup, cost)
9. Offline use (later)
10. Read receipts from photo with AI vision (parked)

## Open questions
- Pay rule to confirm with Iane: on Saturday, Sunday or a holiday, the code pays only the weekend premium (e.g. Sat 00–02 = +20 %, not night +40 %). Premiums do not stack. Is that the contract?
  - 24.11.2026 Iane unsure (thinks they stack; never worked that late). Code unchanged. Check the contract or ask Mika before changing anything.
- Expected payment date: is the 1st of the following month right? Iane to confirm.
- Known gaps: Iane can still add shifts on blocked days; blocks are not in the calendar feed.
- Assignment still needs PRD.md and the diagram added to the repo.

## Not in the repo on purpose
Supabase service_role/secret key, database password, private link tokens.
