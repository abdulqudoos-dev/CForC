# CForC Chrome extension

Save a job from LinkedIn, Indeed, Workday, Greenhouse, Lever or Ashby in one click, and fill application forms with your CForC profile. It only runs on the tab you click it on (`activeTab`), never submits anything, and keeps your profile in `chrome.storage.local`.

## Install (developer mode)
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this `extension/` folder.
3. Open your CForC site, click the extension and press **Sync my profile**. This also remembers your CForC address. You can also set it under ⚙ Settings.

## Use
- **Save this job** — on a job posting. Opens CForC at `/app/capture`, creates the job and prepares the tailored CV, cover letter and messages. If a page isn't recognised, select the job text first.
- **Fill this form** — on an application form. Fills empty fields it recognises (name, email, phone, links, location, current role, salary, notice period, work authorisation, relocation) and highlights them. File uploads (your CV) stay manual. Always review before submitting.
- **Click to copy** — your saved details, for anything autofill can't reach.

## Publish
Zip the folder contents and upload to the Chrome Web Store developer dashboard. Permissions used: `activeTab`, `scripting`, `storage`.
