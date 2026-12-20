# How the Omairemi evolved (human decisions log)

Purpose: show for the assignment how the app grew through Iane's judgement, corrections and domain knowledge, with Claude as the builder. Add a row whenever a decision is made. Dates are dd.mm.yyyy.
Note: this is the compact copy; the full log with the corrections table is `claude/EVOLUTION.md` in the Claude project (copy it here to replace this file).

## Timeline
1. Start: a spreadsheet (Numbers), then a V1 single-file web app made with Gemini (PRD, architecture, handover documents).
2. 10.11.2026 V1 fixes; moved online to GitHub Pages + Supabase; Mika uses a private link with no login; design rounds (four directions, palettes, tags, tabs).
3. 11.11.2026 Phase 1 (Sage & Sand glass, rounding rule, mark paid, Pay to card, PDF); redesign to match the boards after Iane said the first build "feels empty"; Phase 2 (shifts calendar, calendar feed, household per shift, requests, cancelling); Receipts tab; polish.
4. 12.11.2026 Blocked time (Iane's own idea).
5. 16.11.2026 Five new requests ranked with older features (TASKS.md, ROADMAP.md Phase 5).
6. 24.11.2026 Handover to Claude Code: CLAUDE.md, STATUS, DECISIONS.
7. Next: send links, trial next to the spreadsheet; final assignment date in December 2026.

## Decisions and corrections by Iane (selection)
| What | Claude proposed or assumed | Iane decided or corrected | Why |
|---|---|---|---|
| Hosting | Several options | Private link with no login for Mika | Must be no harder for the employer than opening a Numbers file |
| Design | Four directions | Rejected Paper and Soft; wanted macOS/iOS glass; Sage & Sand | Professional, cohesive look |
| Tags | Only special shifts | A tag on every shift, Night tag added | Consistency; she knows her contract |
| Start button | Normal button | Slide-to-start | Prevents accidental taps |
| Month paid | Not in V1 | Mika's tick only, salary and receipts separate | Her spreadsheet; MobilePay for receipts, tax reasons |
| Rounding | Not in app | Start down, end up to 15 min, also manual | Her contract |
| Planned shifts | Counted | Excluded from totals until ended | No unearned pay |
| Time off | Not planned | Block days/hours, private note | Stops requests she would decline |
| Receipts | One For per receipt | One row per receipt, Split, several meals, paste import | Keeps her existing workflow |
| Notifications | Email, SMS, push | Parked | Setup and cost |

## Where Claude's assumptions were wrong
- MobilePay prefilled request links not possible for personal use; the app copies a ready note instead.
- UTC date shifts in first code; fixed with local-date helpers.
- Hours precision too low; column widened.
- First build ignored the chosen design boards; rebuilt after Iane caught it.
- Split receipt was imported as two rows; replaced by the Split option.
- Handover assumed the app code was in this folder; only notes were there. Iane will download the live repo from GitHub (24.11.2026).
- "Orchestrator" role was undefined; Claude asked instead of assuming. Iane confirmed: Claude plans, delegates, checks; helpers' questions reach her only through Claude (24.11.2026).
- New rule: minimise usage in everything; helpers only when cheaper than direct work (24.11.2026).
- GitHub repo had only index.html (11.11), no blocked-time code and no SQL; STATUS had assumed blocks were built and uploaded (24.11.2026).
- Claude found the night-vs-weekend premium overlap while writing the selftest; it was not in the written rules. Sent to Iane to confirm (24.11.2026).
- Weekend vs night premium: Iane unsure; code left as is until the contract is checked (24.11.2026).
- Lecturer asked for a proof chain; Claude pointed to the existing evidence (spreadsheet, Gemini V1 zip, 22 GitHub uploads, decision log) instead of making new material (24.11.2026).
- Claude injected sample data into old versions for screenshots; Iane stopped it: proof must be real screens. Blur also rejected as ugly; her data shown as is (24.11.2026).
- Iane allowed deleting files made today only; _to_delete/ (24 test files, all from 24.11.2026) deleted. CHANGELOG.md built from the real GitHub diffs (24.11.2026).
- Decision log reworded as Iane asked / AI proposed / joint decision / why for one slide; removed the word "lazy" about the employer (24.11.2026).
- Submission pack uploaded and checked by Iane on the live site (24.11.2026).
- Iane renamed the app Omairemi; Claude flagged that renaming the repo would break the employers' links, so only the visible name changed (24.11.2026).
- Lecturer's 03.12 update: submission by 08.12 09:00, 5 min incl. Q&A, pitch + one task live. Presentation plan reshaped; live task is now in (03.12.2026).
- Presentation script and demo notes were public on GitHub since the 24.11 upload (Claude put them in docs/ without flagging it). Moved to private/ (not uploaded); Iane deletes them on GitHub (07.12.2026).
- Iane said Canva, then stopped Claude when it started generating there: she wanted the deck built from the real content like the dashboard, not Canva AI output. Claude built it as a page instead (07.12.2026).
- Iane asked for a restyle after the first deck was done, then a title page because the start felt abrupt. Claude kept the first deck so she can switch back (07.12.2026).
- After the course, Iane asked to move to a proper code project. Claude proposed folder, GitHub link and file split; Iane picked GitHub Desktop over web uploads or Claude pushing (20.12.2026).
- Claude found `sql/` empty while planning the move: the database setup was never saved in the repo. It will be exported from Supabase, not rebuilt from memory (20.12.2026).
- For batch planning Claude offered 4 choices; Iane left them to Claude and noted the employers won't care about batch requests, so the feature is Iane only (20.12.2026).
- Iane added a nuance Claude's options missed: days off should stay hidden from employers so they can still book her if they come back early. Claude split away days into Vacation (shown) and Day off (Iane only) (20.12.2026).
