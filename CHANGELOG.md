# CHANGELOG

Built from the real file changes. On GitHub every upload is named "Add files via upload", so each line below says what that upload actually changed. Hashes link to github.com/ianemattos/mairemi-timesheet/commit/<hash>.

## Before the app
- 2024: Numbers spreadsheet, weekly hours and pay (`docs/screenshots/01`).
- Later: spreadsheet with the 80 h hour bank and premiums (`docs/screenshots/02`).
- 10.11.2026: V1 made with Gemini: a single web page, data saved only in the phone's browser (`docs/screenshots/03`).

## GitHub uploads (live app)
- `6b24b0d` 10.11.2026 21:31: Repository created with a one-line README.
- `612b08d` 10.11.2026 21:32: First app: shift logging, recent shift log, manual entry, monthly report print/PDF, phone and Mac modes; data only in browser.
- `aa46687` 10.11.2026 22:23: Moved to online database (Supabase): login for Iane, read-only private link for Mika, log out, sync status.
- `0cc939c` 10.11.2026 22:29: Top bar fits narrow phone screens.
- `37a1108` 10.11.2026 22:38: Dates shown as dd.mm.yyyy with weekday, times as 24-hour; date and time typing is formatted and checked.
- `114ce76` 10.11.2026 23:11: Empty upload, no file changes.
- `1b89e8f` 11.11.2026 08:07: Full redesign: sand and green look, new layout, payments data (mark paid, payment details) from the database.
- `81a8686` 11.11.2026 08:35: Clearer error message when saving fails; Mark as paid button shown only on employer link.
- `773ee72` 11.11.2026 08:40: PDF monthly report redesigned: new layout, coloured shift-type labels.
- `f786f07` 11.11.2026 08:47: Fix for undoing a salary paid mark.
- `0c4d44c` 11.11.2026 08:48: Calendar added; tap a day to filter shifts for that day.
- `0d1d9a6` 11.11.2026 08:56: Redesign: new colours, Overview, Shifts, Receipts (coming soon), Payments tabs, sick day button.
- `3aa8de3` 11.11.2026 09:24: Shifts can be edited; two-digit years accepted; calendar link button changed.
- `e94139f` 11.11.2026 13:34: Shifts can be assigned to a household (Mika or Annina), remembering the last choice.
- `f241ae6` 11.11.2026 13:47: Shift requests from employers; Iane accepts or declines; badge on Shifts; only Mika marks paid.
- `24bba10` 11.11.2026 14:00: Employers can cancel their own future shifts and requests; Iane sees cancellations and dismisses them.
- `3d05c79` 11.11.2026 14:17: Home screen icon link added; employers only see declined requests.
- `d990d5c` 11.11.2026 14:18: Home screen icon image added.
- `18d1689` 11.11.2026 14:29: Receipts tab built: add, edit, delete, photos, MobilePay note, zip of photos, reminders, paid history, Mika marks paid.
- `9d89385` 11.11.2026 14:37: Paste a receipt log to import many receipts; receipts get Iane's own amount and multiple meal types.
- `ab3504f` 11.11.2026 14:43: Receipts shown as a table with date, time and totals.
- `87696dd` 11.11.2026 14:45: Close (X) button added to the pop-up forms.

- 12.11.2026: Blocked time was built in a chat but never uploaded (see TASKS.md).

## 24.11.2026: workshop session with Claude Code (this folder's git history)
- Brought the live code and plan files into one repository.
- Rewrote PRD.md to match the real app; added TASKS.md, README.md, diagram.png.
- Added the pay selftest (`selftest.html`, 12 checks, PASS).
- Added demo mode (`?demo`, `?demo=mika`) with sample data, so the app can be tried without a login.
- Added real screenshots from spreadsheet to app (`docs/screenshots/`).
