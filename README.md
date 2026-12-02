# Jam board

A small static web app for running a live jam session. Import a Humanitix attendee CSV, see checked-in players grouped by primary instrument, mark the next player and mark players as played. Staff can add late arrivals directly. An optional section lists secondary instruments separately.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static file server. There is no build step or backend. Opening the file directly works offline; service worker preloading is available when served from HTTPS or localhost.

## Use offline

Open the hosted app once while online and leave it open briefly so the service worker can cache the app shell. After that, the app can be reopened and used without network access. If the app is updated, open it online once to receive the new version. All controls, CSV/backup imports, exports, and session state run in the browser; no app feature makes a network request. Browser storage remains local to that device and browser.

## Host free

This folder can be deployed as a static site to GitHub Pages, Cloudflare Pages, Netlify, or another static host. The HTML, CSS, and JavaScript are all in the repository root.

## Data and privacy

The active session is saved in `localStorage` in the browser that is running the app. Refreshing the page keeps the session, but browser storage is device and browser specific; it does not sync across staff devices. Use **Export backup** and **Import backup** to carry the live state between browsers or save a copy. The app imports first name, primary/secondary instruments, event name, and checked-in status. It generates synthetic surnames locally to show a last initial; it never reads or stores attendee surnames, buyer details, email, mobile, order IDs, or payment information. Data stays in that browser and is not sent to the hosting provider by the app.

Because this is a static app, browser data can be cleared by the user or browser. Export a backup if the session is important. Offline reopening through a hosted URL depends on the browser retaining the service worker cache and site storage.

## Import format

Use the CSV export from Humanitix. Rows marked `Checked in` are included when their primary instrument is Guitar, Drums, Bass, or Keys. Other instrument categories and attendees without a tracked primary instrument are skipped. The app recognizes `First name`, `Primary Instrument`, and `Secondary Instrument(s)`. Imported attendees start in Waiting status. Add a late arrival with **＋ Add player** at the bottom of their primary instrument column, type their name, then press Enter or the check button.

## Session controls

- **Next** highlights one active player per instrument group; a player can only be selected in one group at a time.
- **Mark all Next as done** completes the selected player in each instrument group together.
- **Done** marks a player green for that instrument, then moves them to the bottom of that instrument list after one second, alphabetized with the other completed players. **Undo** returns them to the active list for that instrument.
- The **Undo** button reverses the last lineup change, and **Redo** reapplies it. This covers imports, additions, Next, Done, bulk completion, and clearing the session. Up to 30 actions are kept in browser storage.
- Secondary instrument listings track their own Next and Done state. A green or yellow dot shows when that player has played or is up next on another instrument. Both tables share one horizontal scroll area.
- **Clear this session** removes current progress from this browser after a confirmation.
