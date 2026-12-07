# Connect the SNAKD survey to Google Sheets (about 5 minutes, once)

The survey data lives in the SNAKD business Google Workspace account **bader@getsnacked.app** (decided 7 Dec 2026). A template sheet with the three tabs (*Survey Responses*, *Survey Dashboard*, *Configuration*) was created in snackedorders@gmail.com and shared with bader@getsnacked.app as editor:
https://docs.google.com/spreadsheets/d/16aM85Hi5aaxmUm5u8mswbxAMBKdljItn647gTJU9Fl8/edit

## Steps (signed in as bader@getsnacked.app, on a computer)

0. Open the template link → **File → Make a copy** → name **SNAKD — Customer Experience & Feedback** → save in your Drive. Work only in this copy from now on.
1. In the copy → **Extensions → Apps Script**.
2. Delete the sample code, paste the whole of `survey-backend/Code.gs` from this repository, click **Save**.
3. In the function menu choose **setup** → **Run**. Google asks for permission: **Review permissions → choose bader@getsnacked.app → Advanced → Go to project (unsafe) → Allow**. ("Unsafe" only means the script is yours and not reviewed by Google; it can only touch this spreadsheet.)
4. **Deploy → New deployment →** gear icon → **Web app**
   - Description: `SNAKD survey`
   - Execute as: **Me (bader@getsnacked.app)**
   - Who has access: **Anyone**. If only "Anyone within getsnacked.app" is offered, allow external sharing in admin.google.com → Apps → Google Workspace → Drive and Docs → Sharing settings, then try again.
   → **Deploy** → copy the **Web app URL** (ends in `/exec`).
5. Send the URL to Claude (or paste it into `src/content.json` → `settings.survey_endpoint`, run `python3 src/build.py`, commit). The survey section, `/survey/` page and footer link appear only once this is set.

## What this does and doesn't allow
- Visitors can only **send one validated answer row** through the script. The spreadsheet stays private; nobody gets view or edit access.
- The script runs under bader@getsnacked.app. No password or key is stored on the website or in GitHub.
- The script checks every answer against the allowed options, rejects forms filled in under 4 seconds, ignores bots that fill a hidden field, blocks floods (40 per minute across all visitors), and never stores the same submission ID twice.
- Comments starting with `=`, `+`, `-` or `@` are stored as text so they can't run as formulas.

## Later changes
- Edit the script → **Deploy → Manage deployments → Edit → Version: New version → Deploy**. The URL stays the same.
- To stop collecting: Manage deployments → **Archive**. The website then shows its "couldn't save" message, so also clear `survey_endpoint` and rebuild.
- Do not rename the tabs or reorder the columns in *Survey Responses*: the dashboard formulas depend on them.

## Reading results
*Survey Dashboard* updates by itself: total responses, satisfaction (Excellent + Very good) for food, value and experience, average scores, NPS (9–10 minus 0–6, "N/A" excluded), requested improvements, channels, and the last 12 weeks and months. **File → Download → CSV** on *Survey Responses* gives the raw export.

6. When the copy works, delete the template from snackedorders@gmail.com.
