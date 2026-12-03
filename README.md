# Binfet Rohrreinigung · Terminplaner

A German and English appointment planner for Binfet Rohrreinigung in Köln. Select **EN / DE** in the header to change the interface, customer message templates and built-in guide. The nine fictional customers are ready to use on first launch.

## Run locally

- **VS Code Live Server**. Right-click `index.html` and choose **Open with Live Server**.
- **Open the file directly in desktop Chrome**. Double-click `index.html`, then select the repository’s **js** folder when the page asks. Chrome requires this extra selection to read the local modules. The app reads those scripts on your device.
- **Python**. From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/`.

## Try a complete visit

1. Open **Anleitung / Guide** for instructions in the selected language.
2. Open **Neu / New** and try the website enquiry button. Nina Peters appears with a blocked shower drain.
3. Open Nina’s card, choose tomorrow and an available time, and preview the WhatsApp confirmation. For practice, select **Gesendet ✓ / Sent ✓** directly. Opening WhatsApp and sending the message are separate actions.
4. Open **Morgen / Tomorrow**. Find Nina, try the reminder, edit a note and close the card. Reopen it to check the note. Try rescheduling or marking the visit as done. Appointments after tomorrow appear below tomorrow’s list.
5. Use **+ Auftrag / + Job** for a call or WhatsApp enquiry. You can book a time immediately or leave it in the inbox.
6. Use **Beispieldaten zurücksetzen / Reset sample jobs** to restore the original customers and date their appointments relative to today. Confirming replaces the jobs stored by this planner in this browser.

## Publish on GitHub Pages

1. Push the files to the repository’s **main** branch.
2. Open **Settings → Pages → Build and deployment → Deploy from a branch**.
3. Select **main** and **/ (root)** and save.
4. After the Pages deployment finishes, open `https://USERNAME.github.io/REPO/` in desktop or phone Chrome. The app loads from relative paths.

## Files and storage

| File | Responsibility |
|---|---|
| `index.html`, `css/app.css` | Responsive shell, accessible controls, light and dark themes |
| `js/app.js` | Tabs, customer cards, appointment sheets, forms and guide |
| `js/i18n.js` | German and English labels, guide and sample-text translations |
| `js/business.js` | Business name, Köln districts, services, time slots and WhatsApp templates |
| `js/util.js` | Local calendar dates, text escaping and contact links |
| `js/data.js` | Sample records and the async functions `listJobs`, `addJob`, `updateJob` and `resetDemo` |

Jobs stay in this browser’s localStorage. If storage is blocked, they remain available for the current page session. Phone and desktop have independent schedules. The website enquiry button creates a local practice enquiry.

For shared scheduling, replace the data functions in `js/data.js` with Supabase calls, keeping their async interface and job fields. Add staff login and row-level access policies before connecting real customer records. A future website form can create new jobs through the same data layer.
