# Presentation notes (for Iane)

## Proof chain: where the evidence is
1. **Spreadsheet (Numbers):** the starting point. Add a screenshot of it (blur the pay figures if you want).
2. **V1, made with Gemini, 10.11.2026:** `~/Downloads/Mairemi_Care_Timesheet_GitHub_Repo_v5.zip` (index.html, PRD, ARCHITECTURE). It saved data only in the phone's browser.
3. **GitHub history, 22 dated uploads (10.11 21:32 → 11.11 14:45):** github.com/ianemattos/mairemi-timesheet/commits. Each upload is a step you tested and asked for.
4. **Decision log, Iane vs Claude:** `docs/EVOLUTION.md` (compact copy). The full version with the corrections table is `EVOLUTION.md` in your Claude project on claude.ai. `docs/DECISIONS.md` has the dated decisions.
5. **This folder's git history (24.11.2026 →):** handover, selftest, submission pack.

## 5 slides (evolution; you do the talking)
Screenshots are in `docs/screenshots/` (IBAN and MobilePay number blurred in 08 and 11; unblurred originals in `presentation_private/`, not uploaded).

1. **How decisions were made:** the table below. Talk: I set the rules and the goals, the AI proposed options, we decided together.
2. **Spreadsheet:** `01-spreadsheet-2024-weekly.png` → `02-spreadsheet-hour-bank-premiums.png`. Talk: first weekly hours and pay; then I added the 80 h hour bank and premiums, which became the app's pay rules.
3. **Gemini V1 (10.11):** `03-v1-gemini-10-11-2026.jpg`. Talk: it worked, but data stayed on my phone, so the employers could not see it. That's why we moved online. Why I moved from Gemini (university edu version) to Claude:
   - Data only on my phone; the employers had to see it.
   - Weak design: it couldn't produce the look I wanted.
   - Limited reasoning: it kept forgetting rules and earlier decisions.
   - It broke its own working code again and again.
4. **Live app, built step by step (10–11.11):** `04-github-upload-history.jpg` + `06-app-overview.jpg`, `07-app-shifts-calendar.jpg`, `08-app-payments.jpg`, `09-app-receipts.jpg`, `10-employer-link-overview.jpg`, `11-employer-payments-mark-paid.jpg`. Talk: 22 dated uploads; my view vs the employer's private link; the full list is in CHANGELOG.md.
5. **Proof it's right:** `05-selftest-pass.jpg`. Talk: the pay engine is checked against shifts with known answers: 12 of 12 pass. Next steps: TASKS.md.

## Slide 1 table: how decisions were made (chronological)
| Date | Iane asked | AI proposed | Joint decision | Why |
|---|---|---|---|---|
| 10.11 | Turn my spreadsheet into an app | Gemini: one page, phone + desktop view, data in the browser | Kept my pay rules and both views | Matches the contract, but data stayed on one phone |
| 10.11 | Employer must see my hours without logging in | Claude: online database (Supabase) + private link | Private link, no login for the employers | No harder than opening a spreadsheet |
| 11.11 | A professional look | Four design directions | Glass "Sage & Sand"; first build redone to match it | AI ignored the chosen boards; I caught it |
| 11.11 | Round times like my contract | Not in the app | Start down, end up to 15 min | Contract rule |
| 11.11 | No pay for shifts not yet done | Count planned shifts | Planned shifts left out until they end | No unearned pay |
| 11.11 | Track what is paid | Not in V1 | Employer marks paid; salary and receipts separate | Paid by different routes (payroll, MobilePay) |
| 11.11 | Log receipts like I already do | One "for" per receipt | One row per receipt, Split option, paste import | Keeps my existing workflow |
| 24.11 | Lecturer may want to try it | Demo account or demo mode | Demo mode, sample data, nothing saved | No real data exposed |

## Supabase in short
- **What:** an online database with logins, security rules and file storage, run for you. Free for a project this size.
- **Why it was needed:** V1 kept the shifts only inside the browser on my phone. Mika, on his own device, could never see them. The data had to live online, in one place both of us can reach.
- **Why Supabase:** GitHub Pages can only host a web page; it cannot store data. Supabase adds the missing part without me running a server. Its security rules let me log in to edit, while Mika and Annina get a private link that can only see, request and mark paid. That was my requirement: "no harder for Mika than opening a Numbers file".
- **How I know:** Claude suggested it on 10.11.2026 when I said Mika must see my hours without logging in (see DECISIONS, 10.11.2026). I chose it and set it up myself: I ran the SQL files (written by Claude) in Supabase. One of them created the photo bucket, the online folder where receipt photos are stored.
