# Omairemi

*Oma* is Finnish for "my", and a play on *Mairemi* (Maire + Remi, the twins). Formerly Mairemi Care Timesheet.

A timesheet and pay app for a nanny and the family she works for. The nanny logs shifts and receipts on her phone. The parents see everything through a private link, request shifts and mark payments as done.

University assignment: *AI in Expert Work* (Metropolia), Vibe Coding. Built with Claude as the coding assistant. The author wrote no code.

## Use it
- **Live app:** https://ianemattos.github.io/mairemi-timesheet/
- **Nanny:** log in with email and password, then use **Start/Stop**, add a shift by hand, log a sick day or add a receipt.
- **Parents:** open the private link they were sent (`…/?v=<token>`). No login. They can see the month, request a shift and use **Mark as paid**.
- **Try it without a login:** `…/mairemi-timesheet/?demo` (employee view) or `?demo=mika` (employer view). Sample data, names shown as Employee/Employer, nothing is saved.
- **Proof that the pay maths is right:** open `selftest.html` on the live site. It shows **PASS** when all 12 checks match.

## Files
| File | What it is |
|---|---|
| `index.html` | The page (no build step) |
| `css/app.css` | Styles |
| `js/pay.js` | Pay engine: rates, premiums, rounding, totals |
| `js/demo.js` | Demo mode with sample data |
| `js/app.js` | Screens, data loading, Supabase calls |
| `selftest.html` | Pay-engine checks against shifts with known answers |
| `PRD.md` | Product requirements |
| `diagram.png` | How users, screens and data fit together |
| `TASKS.md` | What is done and what is next |
| `CHANGELOG.md` | Every version, dated, from spreadsheet to now |
| `ARCHITECTURE.md` | First technical plan (V1, superseded by the Supabase build) |
| `CLAUDE.md` | Instructions for the AI assistant (the "AGENTS.md") |
| `docs/` | Status, decisions, the human-in-the-loop log |
| `docs/screenshots/` | Real screenshots from spreadsheet to app, in order |
| `sql/setup.sql` | Database setup (tables, security rules, functions), exported from Supabase |
| `tests/run-selftest.sh` | Runs the selftest from the Mac terminal |

## Run it yourself
1. Download the repository and serve the folder with any static server, for example `python3 -m http.server`, then open `http://localhost:8000`.
2. The app needs its Supabase project to load data. Without a login or private link, use `?demo` (works offline too) and `selftest.html`.

## Tech
Vanilla JavaScript; Supabase (Postgres, Auth, row-level security, token-checked functions, storage); jsPDF; JSZip; GitHub Pages.
