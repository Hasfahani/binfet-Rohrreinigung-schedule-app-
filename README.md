# Terminplaner Demo für einen Sanitär- und Heizungsbetrieb

A clickable demo of a scheduling tool for a plumber in Germany. It is plain HTML, CSS and JavaScript (ES modules), with no backend, build step or install. The sample data is stored in the browser (localStorage).

## Run locally

The app uses ES modules. **Chrome blocks modules on `file://` pages**, so double-clicking `index.html` shows an empty page. Start a small local server instead:

- **VS Code:** install the "Live Server" extension, right-click `index.html` and choose **Open with Live Server**.
- **Or in a terminal** (Python installed):
  ```
  python -m http.server 8000
  ```
  Then open http://localhost:8000

To test on a phone, open the GitHub Pages link (below), or use your computer's IP address on the same Wi-Fi network.

## Publish on GitHub Pages

1. Push the repo to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, then **Save**.
4. After about a minute the app is live at `https://USERNAME.github.io/REPO/`.

All paths are relative, so it works in that subfolder.

## Files

| File | Purpose |
|---|---|
| `index.html` | App shell (top bar, demo bar, tabs, sheet) |
| `css/app.css` | Styles, light/dark mode, phone frame on desktop |
| `js/business.js` | Business name, areas, services, time slots, WhatsApp texts |
| `js/data.js` | **The only data layer**: `listJobs`, `addJob`, `updateJob`, `resetDemo` |
| `js/util.js` | Escaping, local date helpers, wa.me / Maps / tel links |
| `js/app.js` | UI and interactions |

To adapt it for another business, edit `js/business.js` and the sample jobs at the end of `js/data.js`.

## Demo notes

- The sample dates are relative to today. On the first visit each day, the demo reloads fresh sample data. **zurücksetzen** does the same at any time.
- If the browser blocks storage, the demo still works but forgets changes on reload.
- WhatsApp links open `wa.me` with the message already filled in. "Gesendet ✓" only saves the appointment; nothing is sent automatically.

## Next steps

1. **Supabase:** replace `js/data.js` with a version that has the same four async functions and reads and writes a `jobs` table. The UI does not need to change.
2. **Login:** add Supabase Auth (email magic link) so only the business can see its jobs, with row-level security on the table.
3. **Website form:** have the business website's contact form insert a row with `source: 'Website'` and `status: 'neu'`. It then appears under **Neu**, like the demo button shows today.
