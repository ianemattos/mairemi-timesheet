# DECISIONS (newest first)

Full reasoning and Iane's corrections: `docs/EVOLUTION.md`.

- 16.11.2026 Dropped: mismatch flag for amount paid (Iane handles it herself).
- 16.11.2026 Ranked 5 new requests with older features (see STATUS). Dark view only for employers, follows device setting.
- 16.11.2026 Receipts "mark as paid" also for Iane; Mika's button stays.
- 16.11.2026 Expected payment date shown as "usually", not a deadline.
- 12.11.2026 Blocked time: employers see "Blocked" without reason and cannot request it.
- 11.11.2026 Notifications (email, SMS, push) parked: setup and cost.
- 11.11.2026 Receipts: one row per receipt, Split option, several meals, paste import from the MobilePay chat (duplicates skipped); photos optional.
- 11.11.2026 Employers cancel own future shifts, no deadline (hour bank).
- 11.11.2026 Future shifts excluded from totals until ended.
- 11.11.2026 Start rounds down, end rounds up to 15 min, also for manual entries.
- 11.11.2026 Sage & Sand glass design; slide-to-start; tag on every shift; Night tag added.
- 11.11.2026 Mark paid is Mika's action only (Iane can undo); salary and receipts marked separately (MobilePay, tax reasons). Annina cannot mark paid.
- 11.11.2026 Mika and Annina see all shifts of both households.
- 11.11.2026 Delivery scope: full version.
- 10.11.2026 Hosting: GitHub Pages + Supabase; Mika and Annina use private `?v=` token links, no login; Iane logs in with email and password.
- 10.11.2026 Pay calculation stays in the browser (ported from V1); money format with comma decimals.
- 10.11.2026 Apple Calendar feed for Iane, Google-compatible feed for employers.
- 24.11.2026 Blocked time left out of the submission (code never uploaded); listed in TASKS as next.
- 24.11.2026 Pay selftest reads the pay functions straight from index.html, so it tests the live code, not a copy.
- 24.11.2026 Lecturer access: demo mode with sample data (not a real login); demo shows roles, not names.
- 24.11.2026 Presentation screenshots: only real screens, no sample data injected into old versions, no blur.
- 10.11.2026 Moved from Gemini (uni edu version) to Claude: data only on one phone, weak design, forgot rules and decisions, kept breaking its own code (Iane, recorded 24.11.2026).
- 24.11.2026 App renamed Omairemi (oma = my, play on Mairemi). Visible name only; repo and web address unchanged so private links and calendar feeds keep working.
- 03.12.2026 App frozen until after the presentation; new requests are parked.
- 03.12.2026 Live task in the presentation runs in demo mode (no real data on screen, nothing saved).
- 07.12.2026 Slides built by Claude as a page (like the dashboard), not with Canva AI; Apple style in the app's Sage & Sand colours; decision table is illustrative, not meant to be read line by line.
- 07.12.2026 Presentation uses the black terminal-style deck (inspired by a Canva template Iane liked, built by Claude, not the paid template), with a title page; the sage deck stays as a backup. Both have a link straight to the ?demo.
- 20.12.2026 Project moved out of iCloud to `~/Developer/omairemi`, linked to GitHub through GitHub Desktop (Iane pushes with one click; no more web uploads). Same repo and live link, so the employers' links keep working.
- 20.12.2026 App split into css/ and js/ files, no build step; the pay engine sits alone in `js/pay.js`, which the selftest loads directly.
- 20.12.2026 Database setup kept as one exported file, `sql/setup.sql`, refreshed with `sql/export-schema.sql` after any DB change (instead of the old numbered files that were lost).
- 20.12.2026 Batch shift planning: weekdays + date range with untick in a preview; the same times for the whole batch; holidays and days that already have a shift are skipped; Iane only (employers keep single requests). Max 3 months per batch. Claude picked these; Iane approved ("whatever you feel is best").
- 20.12.2026 Away days: Vacation or Day off. Pay unchanged (they don't count as hours or use vacation days; they only remove the chance of overtime). Not in the calendar feed, only on the Omairemi calendar. Employers see only Vacation, so they can still request shifts on days off if plans change.
