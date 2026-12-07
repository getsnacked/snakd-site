# Connect the SNAKD survey to Google Sheets (about 5 minutes, once)

The spreadsheet **SNAKD — Customer Experience & Feedback** is already in the SNAKD Google Drive (snackedorders@gmail.com) with three tabs: *Survey Responses*, *Survey Dashboard*, *Configuration*.

Spreadsheet: https://docs.google.com/spreadsheets/d/16aM85Hi5aaxmUm5u8mswbxAMBKdljItn647gTJU9Fl8/edit

## Steps (signed in as snackedorders@gmail.com, on a computer)

1. Open the spreadsheet → **Extensions → Apps Script**.
2. Delete the sample code, paste the whole of `survey-backend/Code.gs` from this repository, click **Save**.
3. In the function menu choose **setup** → **Run**. Google asks for permission: **Review permissions → choose the SNAKD account → Advanced → Go to project (unsafe) → Allow**. ("Unsafe" only means the script is yours and not reviewed by Google; it can only touch this spreadsheet.)
4. **Deploy → New deployment →** gear icon → **Web app**
   - Description: `SNAKD survey`
   - Execute as: **Me (snackedorders@gmail.com)**
   - Who has access: **Anyone**
   → **Deploy** → copy the **Web app URL** (ends in `/exec`).
5. Send the URL to Claude (or paste it into `src/content.json` → `settings.survey_endpoint`, run `python3 src/build.py`, commit). The survey section, `/survey/` page and footer link appear only once this is set.

## What this does and doesn't allow
- Visitors can only **send one validated answer row** through the script. The spreadsheet stays private; nobody gets view or edit access.
- The script runs under the SNAKD Google account. No password or key is stored on the website or in GitHub.
- The script checks every answer against the allowed options, rejects forms filled in under 4 seconds, ignores bots that fill a hidden field, blocks floods (40 per minute across all visitors), and never stores the same submission ID twice.
- Comments starting with `=`, `+`, `-` or `@` are stored as text so they can't run as formulas.

## Later changes
- Edit the script → **Deploy → Manage deployments → Edit → Version: New version → Deploy**. The URL stays the same.
- To stop collecting: Manage deployments → **Archive**. The website then shows its "couldn't save" message, so also clear `survey_endpoint` and rebuild.
- Do not rename the tabs or reorder the columns in *Survey Responses*: the dashboard formulas depend on them.

## Reading results
*Survey Dashboard* updates by itself: total responses, satisfaction (Excellent + Very good) for food, value and experience, average scores, NPS (9–10 minus 0–6, "N/A" excluded), requested improvements, channels, and the last 12 weeks and months. **File → Download → CSV** on *Survey Responses* gives the raw export.
