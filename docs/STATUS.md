# STATUS (handover 24.11.2026)

Read first, update last in every session.

**Moved (20.12.2026):** the project now lives in `~/Developer/omairemi`, a GitHub Desktop clone of `ianemattos/mairemi-timesheet`. Claude commits; Iane clicks Push origin. The old iCloud folder is an archive. App split into `index.html`, `css/app.css`, `js/pay.js`, `js/demo.js`, `js/app.js` (same behaviour; selftest PASS 12/12, demo checked in both views).

**Database setup saved (20.12.2026):** `sql/setup.sql`, exported from the live project (7 tables, 15 functions, policies, grants, receipts bucket). No secrets in it.

**Batch shift planning built (20.12.2026):** Add shift sheet has "One shift / Plan several" (Iane only). Pick From, To, weekdays and times; preview shows each shift with pay, skips holidays and days that already have a shift, single days can be unticked; one save adds all. No DB change, so the ICS feed picks them up. Selftest PASS 12/12, checked in demo (both views). Waiting for Iane's push and live check.
Demo-only console error seen on load (`clone` in js/demo.js via loadActive, "undefined" is not valid JSON); not caused by this change, look at it later.

**Away days built (20.12.2026):** "Mark away" on the day card (Iane): From, To, Vacation or Day off. Calendar shades them; Mika and Annina see only Vacation (via `viewer_away`), so days off stay bookable. Warning before adding/requesting on an away day (employers only for Vacation); batch planning skips away days. Pay unchanged; not in the ICS feed (Iane's choice). Needs `sql/away_days.sql` run once in Supabase (until then the app works, just no away days). Its contents are appended to setup.sql; replace with a fresh export later. Tested in demo, both views; selftest PASS.
Iane: off from 18.12.2026 (kids at grandparents), vacation 27.12.2026–15.01.2027.

**Next:** rest of the parked list.

**Reminder for Claude:** the presentation is done. When working on the parked list, ask for her tax card % and one payslip (gross/net).

## Submission (from Moodle + Vibe_Coding_Assignment V_1.0.pptx)
- Lecturer update 03.12.2026: submit in Moodle by **Tue 08.12.2026 09:00** (before presenting): GitHub link (must open for him) or ZIP with working project, short run instructions, PRD.md, planning diagram.
- Presentation: **5 minutes total incl. Q&A**. Elevator pitch ("I have built a tool that…"), idea, who it's for, what it makes easier; then one task start to finish and explain the result; ~1 min for a question.
- Repo must hold: PRD.md, diagram (PNG/PDF/JPG), TASKS.md, README.md (how to use), code; AGENTS.md optional (CLAUDE.md covers it).
- Lecturer answers 24.11.2026: privacy OK (Iane is fine with it). New: show a proof chain that the idea is hers (see private/PRESENTATION_NOTES.md). Demo account wanted in case he asks to run it.
- Questions asked: 1. real names/pay public OK or anonymise? 2. GitHub link + live demo enough, or must grader run it? 3. include sql/? 4. slides needed, length?
- Done 24.11.2026: PRD.md rewritten to match the real app, TASKS.md, README.md, diagram.png (+ diagram.svg source), selftest.html (12 checks PASS; tests/run-selftest.sh runs it on the Mac), docs/DEMO.md.
- Demo mode built 24.11.2026: `?demo` / `?demo=mika`, sample data in memory, names shown as Employee/Employer/Employer 2. Tested both views (add, delete, accept, request, mark paid, cancel).
- Screenshots in docs/screenshots (real only, per Iane): spreadsheets, Gemini V1 (empty), GitHub history, selftest. Missing: current app with real data (needs Iane's login in the browser pane).
- CHANGELOG.md built from real GitHub diffs. Live-app screenshots taken (IBAN ones kept in presentation_private/, not in repo).
- Uploaded to GitHub 24.11.2026; Iane checked login, ?demo and selftest PASS on the live site.
- Left for Iane: build the 5 slides from private/PRESENTATION_NOTES.md; full EVOLUTION log stays in the Claude project (Iane shows it if the lecturer asks); rehearse explaining pay rules, Supabase, Gemini move. Upload in one batch after the lecturer's answers.

## Code status (24.11.2026)
- `index.html` is from GitHub (last upload 11.11.2026). It has receipts but NOT blocked time. A newer version was not found on the Mac.
- `PRD.md`, `ARCHITECTURE.md` come from the 10.11 zip: may be out of date.
- `sql/` is still empty: the SQL files only exist in Supabase.

## Rename (24.11.2026)
- App renamed Omairemi (visible name only; repo/URL unchanged). Uploaded and checked by Iane 24.11.2026.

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

## Parked: after the presentation
**Next big step (Iane, 18.12.2026):** move the app to a proper code project; new features (batch shift planning first) go there. Full list in TASKS.md.
- Optional: wipe docs/PRESENTATION_NOTES.md and docs/DEMO.md from the GitHub history (they sit in the 24.11 upload). Rewrite history carefully, keep upload dates.
- Month picker: the "Nov" button looks good, but tapping it opens the phone's plain list. Replace with a matching pop-up of month buttons (Iane, 03.12.2026).
- Open money items are in `private/ledger.md` (not in git): enter them when advances exist.
- Advances: record salary advances and subtract them from the month's pay (Iane, 02.12.2026). Usually Iane records them, either can; employers see them.
- Gross/net for Iane: show net pay after withholding (tax card %) and employee deductions (Iane, 02.12.2026). Iane only; employers don't see net. Tax % (base, additional, income limit) from her tax card; pension and unemployment shares are not on the tax card: take from a payslip. Keep tax card details out of the repo.
- Household tag (Mika/Annina) on Start shift: today it reuses the last tag, which is usually wrong. Fix after the presentation (Iane, 25.11.2026).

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
