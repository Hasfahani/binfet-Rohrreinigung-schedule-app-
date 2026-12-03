# Binfet Rohrreinigung – Terminplaner

Appointment scheduler for Binfet Rohrreinigung. It collects enquiries, books time slots, confirms and reminds customers by WhatsApp, and keeps the day's jobs in one place. German and English (switch with the **EN / DE** button in the top bar).

Plain HTML, CSS and JavaScript (ES modules): no backend, build step or install.

> **Important:** for now, jobs are saved in the browser (localStorage) **on this one device only**. They are not shared between phone and computer and are lost if the browser data is cleared. The next step below (Supabase) fixes that.

## Example customers

The first time the app is opened on a device, it loads 9 example customers (spread over Neu, Heute and Morgen, dated from that day). After that they are normal jobs: you can finish, cancel or reschedule them, and they are never reloaded or reset. To edit the examples, see `sampleJobs()` at the end of `js/data.js`.

## Run locally

The app uses ES modules. **Chrome blocks modules on `file://` pages**, so double-clicking `index.html` shows an empty page. Start a small local server instead:

- **VS Code:** install the "Live Server" extension, right-click `index.html` and choose **Open with Live Server**.
- **Or in a terminal** (Python installed): `python -m http.server 8000`, then open http://localhost:8000

## Publish on GitHub Pages

1. Go to **Settings → Pages** in this repo.
2. Under "Build and deployment", choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, then **Save**.
3. After about a minute the app is live at `https://hasfahani.github.io/binfet-Rohrreinigung-schedule-app-/`.

All paths are relative, so it works in that subfolder.

## Files

| File | Purpose |
|---|---|
| `index.html` | App shell (top bar, tabs, detail sheet) |
| `css/app.css` | Styles, light/dark mode, phone frame on desktop |
| `js/business.js` | Business name, areas, services, time slots, WhatsApp texts (DE + EN) |
| `js/i18n.js` | German and English interface texts |
| `js/data.js` | **The only data layer**: `listJobs`, `addJob`, `updateJob` |
| `js/util.js` | Escaping, local date helpers, wa.me / Maps / tel links |
| `js/app.js` | UI and interactions |

## How it works

- **Neu:** new enquiries. Open one, choose a day and time, and send the confirmation by WhatsApp. **Gesendet ✓** saves the appointment.
- **Heute / Morgen:** the day's jobs, with Route, Anrufen, Erinnern (tomorrow's jobs), Verschieben, Erledigt and Absagen. Notes save automatically.
- **+ Auftrag:** enter a job from a phone call or WhatsApp, and set the appointment straight away if you like.
- WhatsApp opens with the message already filled in; nothing is sent automatically. The message language follows the app language.

## Next steps

1. **Supabase:** replace `js/data.js` with a version that has the same async functions and reads and writes a `jobs` table. The UI does not need to change, and jobs are then shared across devices.
2. **Login:** add Supabase Auth (email magic link) so only the business can see its jobs, with row-level security on the table.
3. **Website form:** have the business website's contact form insert a row with `source: 'Website'` and `status: 'neu'`. It then appears under **Neu** automatically.
