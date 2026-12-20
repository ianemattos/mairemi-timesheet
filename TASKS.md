# TASKS

## Done
- [x] Phase 0–1: shift logging, timer, sick day, pay engine, month overview
- [x] Phase 2: employer private links, shift requests, cancel
- [x] Phase 3: calendar feed, payments (mark paid, undo, payment details), PDF report
- [x] Phase 4: receipts (add, edit, photo, paste log, MobilePay note, mark paid, ZIP)
- [x] Pay engine selftest (`selftest.html`, 12 checks)

## Before submission (Moodle by 08.12.2026 09:00)
- [ ] Submit GitHub link in Moodle: https://github.com/ianemattos/mairemi-timesheet
- [ ] Delete test shifts in the live app
- [ ] Final test of receipts
- [ ] Demo run-through
- [ ] Send links to Mika and Annina

## Parked: after the presentation
**Plan (Iane, 18.12.2026):** school is over; the app moves to a proper code project soon (real file structure, version control, tests). Build new features there, not as patches to the single `index.html`.

- Optional: wipe docs/PRESENTATION_NOTES.md and docs/DEMO.md from the GitHub history (they sit in the 24.11 upload). Rewrite history carefully, keep upload dates.
- [ ] Demo mode: hidden console error on load (empty active shift in demo data); page works. Also: switching views reloads sample data, so a shift added in the employee view is not in the employer view (04.12.2026).
- [ ] Month picker: the "Nov" button looks good, but tapping it opens the phone's plain list. Replace with a matching pop-up of month buttons (Iane, 03.12.2026).
- [ ] Advances: record salary advances and subtract them from the month's pay (Iane, 02.12.2026). Usually Iane records them, either can; employers see them.
- [ ] Gross/net for Iane: show net pay after withholding (tax card %) and employee deductions (Iane, 02.12.2026). Iane only; employers don't see net. Tax % (base, additional, income limit) from her tax card; pension and unemployment shares are not on the tax card: take from a payslip. Keep tax card details out of the repo.
- [x] Away days (built 20.12.2026): Vacation / Day off ranges; employers see only Vacation. Iane off from 18.12.2026, vacation 27.12.2026–15.01.2027.
- [x] Batch shift planning (built 20.12.2026): add several future shifts in one go (e.g. a week or a repeating pattern) instead of one by one (Iane, 18.12.2026). Build it in the new code project, not in the single index.html.
- [ ] Household tag (Mika/Annina) on Start shift: today it reuses the last tag, which is usually wrong. Fix after the presentation (Iane, 25.11.2026).

## Ideas (later, no work planned)
- [ ] Make a general version for freelancers and self-employed people, not only nannies: each user sets their own rates, premiums and rounding instead of Iane's built-in pay rules. The lecturer suggested marketing it (08.12.2026).

## Next (Phase 5, ranked)
1. [ ] Highlight bank holidays on the calendar
2. [ ] Iane can mark receipts paid
3. [ ] Block dates ahead (Iane only); also stop shifts on blocked days and show blocks in the calendar feed
4. [ ] Expected payment date per month
5. [ ] Lock a paid month against edits
6. [ ] Dark view
7. [ ] Paid archive grouped by year
8. [ ] Notifications · offline use · AI receipt reading (parked)
