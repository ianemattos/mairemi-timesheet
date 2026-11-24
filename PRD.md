# PRD: Mairemi Care Timesheet

## 1. Overview
Iane is the nanny of the twins Maire and Remi. Each month she has to show the parents, Mika and Annina, how many hours she worked, which premiums apply, what she spent on the children, and what is still unpaid. Before this app that meant notes, screenshots and mental maths, and the parents had to trust the numbers.

The app is one web page. Iane logs her work from her phone, and the pay is calculated by the contract rules. The parents open a private link to see the same numbers, request shifts and mark payments as done.

## 2. Users, problem, value
| User | Problem | Value |
|---|---|---|
| Iane (nanny, logs in) | Hours, premiums and receipts scattered; pay maths by hand | Shifts logged in seconds; pay worked out by the contract rules |
| Mika (employer, private link) | Has to check hours and pay; works full time | Sees the month at a glance, marks salary and receipts paid with one button |
| Annina (employer, private link, often abroad) | Needs to plan childcare remotely | Requests shifts and sees the calendar from anywhere |

## 3. Features
### Must have (built)
- **Shift logging:** live start/stop timer, manual entry and edit, paid sick day (3,0 h on Mon, Tue, Wed, Fri).
- **Pay engine:** contract rules in section 5, applied automatically to every shift.
- **Month overview:** hours against the 80 h bank, base, overtime, premiums and the month's total.
- **Employer view:** read-only private link per parent, with no account or password.
- **Shift requests:** parents request a shift; Iane accepts or declines; either side can cancel.
- **Payments:** Mika marks a month's salary paid; Iane can undo. Payment details (IBAN, MobilePay) are shown for copying.
- **Receipts:** add, edit, photo, paste a log, MobilePay note, mark paid, download photos as ZIP.
- **Calendar feed:** shifts can be subscribed to in Apple or Google Calendar.
- **PDF report** of the month.

### Optional (later, ranked)
1. Highlight bank holidays on the calendar
2. Iane can mark receipts paid
3. Block dates ahead (built in a chat, never uploaded: to rebuild)
4. Expected payment date per month
5. Lock a paid month
6. Dark view
7. Paid archive by year
8. Notifications, offline use, reading receipts from a photo with AI (parked)

## 4. Main user flow
1. Iane taps **Start** when the shift begins and **Stop** at the end (or types the times).
2. The app rounds the times, applies the premiums and saves the shift.
3. Mika or Annina opens their link and sees the month, the shifts and the total.
4. At month end Mika pays and taps **Mark as paid**. Iane sees the paid date.

**Inputs:** date, start, end, note, who requested it; receipts (date, amount, meals, photo).
**Outputs:** month total in euros, shift list with premium tags, calendar feed, PDF, receipt ZIP.

## 5. Rules (contract)
- Base 15,50 €/h. Monthly floor 1 240,00 € covers up to 80 h.
- Over 80 h: overtime at 15,50 €/h on top of the floor.
- Premiums from hour 1, on top: evening Mon–Fri 18–22 **+15 %**, night 22–06 **+40 %**, Saturday **+20 %**, Sunday and Finnish bank holidays **+100 %**. Saturday/Sunday/holiday rules win over evening and night.
- Start rounds down and end rounds up to 15 minutes.
- Sick day counts 3,0 h, only on Mon, Tue, Wed, Fri.
- Shifts in the future are not counted in totals.
- Parents can only see data and do the actions above. They cannot edit or delete shifts.

## 6. Design and technical needs
- Phone first for Iane; the employer screens need the least possible work (one obvious action, no jargon).
- Finnish formats: 1 240,00 €, dd.mm.yyyy, 24-hour times.
- One `index.html` (no build step) on GitHub Pages, with data in Supabase (Postgres, login, row-level security, token-checked functions for the private links, photo storage).
- No secrets in the repository.

## 7. Success tests
1. `selftest.html` shows **PASS** (known shifts give the expected euros).
2. Iane logs a shift on her phone and it shows in Mika's link within a minute.
3. Mika marks a month paid, and Iane sees the paid date.
4. Annina requests a shift, Iane accepts it, and it appears in the calendar feed.
