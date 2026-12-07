# SNAKD survey ↔ Google Sheets (set up 7 Dec 2026)

## Current setup
- **Spreadsheet:** "SNAKD — Customer Experience & Feedback", owned by **bader@getsnacked.app**
  https://docs.google.com/spreadsheets/d/1VQ35GYXMLsyub5sPLevqwRDG9byhuer_faRSRq4q3JY/edit
  Tabs: *Survey Responses*, *Survey Dashboard*, *Configuration*.
- **Receiver:** standalone Apps Script project **"SNAKD Survey"** (bader@getsnacked.app → script.google.com), code = `survey-backend/Code.gs`. It opens the sheet by `SPREADSHEET_ID` at the top of the file.
- **Deployment:** Web app, Version 2 "v2 survey + popcorn vouchers + staff check" (7 Dec 2026), Execute as **Me (bader@getsnacked.app)**, Who has access **Anyone**.
- **Web app URL** (in `src/content.json` → `settings.survey_endpoint`):
  https://script.google.com/macros/s/AKfycbzu-zP_PkhOHcX48UkNMUp4yqx5Vk3pFokIboHyrVmivhhO89cod-R5qsd4rdn9KJ1B/exec
- Permission granted: Google Sheets only.
- Live test (7 Dec 2026, 18:02): a valid answer was saved as one row with Riyadh date/time; resending the same ID was accepted without a second row; an invalid rating was rejected (`error: q2`). Test row ID: `TEST-CLAUDE-SETUP-0001`.

## Free popcorn voucher (added 7 Dec 2026, script version 2)
- Last survey step (optional): name + Saudi mobile + consent → one code `SNK-XXXXX` for a free popcorn in any flavour, collected at the SNAKD Al Muruj window. "Send without popcorn" skips it.
- Rules: one code per mobile number every **30 days**; valid **7 days** (until the end of the 7th day, Riyadh time). Same name + number with an unused code gets the same code back; anyone else on that number gets "you can get another from …".
- Stored in the **Vouchers** tab (code, issued, valid until, name, phone, status, redeemed date/time, language). No survey answers or submission IDs there, so answers stay anonymous. Rows older than 6 months are deleted automatically.
- Dashboard rows 17–18: vouchers issued / redeemed.
- **Staff page:** getsnacked.app/staff/ (English: /en/staff/). Not linked anywhere, hidden from search engines. Enter the staff PIN once per device, type the 5 letters after `SNK-`, check name + last 4 digits, tap *Hand over popcorn* twice to redeem.
- **Staff PIN:** stored only in the Apps Script project (Project Settings → Script properties → `STAFF_PIN`), never in this repository. To change it, edit that value; no redeploy needed. 10 wrong PINs lock checks for 15 minutes.
- Script permission: Google Sheets only (`oauthScopes` in appsscript.json).

## What this does and doesn't allow
- Visitors can only **send one validated answer row** through the script. The spreadsheet stays private; nobody gets view or edit access.
- The script runs under bader@getsnacked.app. No password or key is stored on the website or in GitHub.
- The script checks every answer against the allowed options, rejects forms filled in under 4 seconds, ignores bots that fill a hidden field, blocks floods (40 per minute across all visitors), and never stores the same submission ID twice.
- Comments starting with `=`, `+`, `-` or `@` are stored as text so they can't run as formulas.

## Changing the script
1. script.google.com (as bader@getsnacked.app) → **SNAKD Survey** → paste the new `Code.gs` → Save.
2. **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy.** The URL stays the same.
- To stop collecting: Manage deployments → **Archive**, then clear `survey_endpoint` and rebuild (the survey hides itself).
- Do not rename the tabs or reorder the columns in *Survey Responses*: the dashboard formulas depend on them.
- If you ever make a new sheet, put its ID in `SPREADSHEET_ID`, run **setup** once, and deploy a new version.

## Rebuilding from scratch
script.google.com → New project → paste `Code.gs` (set `SPREADSHEET_ID`) → Run **setup** → allow access → Deploy → New deployment → Web app (Me / Anyone) → copy the `/exec` URL into `settings.survey_endpoint` → `python3 src/build.py`.

## Reading results
*Survey Dashboard* updates by itself: total responses, satisfaction (Excellent + Very good) for food, value and experience, average scores, NPS (9–10 minus 0–6, "N/A" excluded), requested improvements, channels, and the last 12 weeks and months. **File → Download → CSV** on *Survey Responses* gives the raw export.

## Housekeeping done (7 Dec 2026, owner approved)
- Test row `TEST-CLAUDE-SETUP-0001` removed; dashboard back to 0, formulas intact.
- Old template in snackedorders@gmail.com moved to Drive trash (restorable for 30 days).
