# Jam board

A small static web app for running a live jam session. Import a Humanitix attendee CSV, see checked-in players grouped by primary instrument, mark the next player and mark players as played. Staff can add late arrivals as pre-purchased or door sales. An optional section lists secondary instruments separately.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static file server. There is no build step or backend.

## Host free

This folder can be deployed as a static site to GitHub Pages, Cloudflare Pages, Netlify, or another static host. The HTML, CSS, and JavaScript are all in the repository root.

## Data and privacy

The active session is saved in `localStorage` in the browser that is running the app. Refreshing the page keeps the session, but browser storage is device and browser specific; it does not sync across staff devices. Use **Export backup** and **Import backup** to carry the live state between browsers or save a copy. The app imports only first name, primary/secondary instruments, ticket source, event name, and checked-in status. It does not store last names, buyer details, email, mobile, order IDs, or payment information. Data stays in that browser and is not sent to the hosting provider by the app.

Because this is a static app, browser data can be cleared by the user or browser. Export a backup if the session is important.

## Import format

Use the CSV export from Humanitix. Rows marked `Checked in` are included. The app recognizes `First name`, `Primary Instrument`, `Secondary Instrument(s)`, and related `Other` fields. If the export includes `Sales Channel` or a ticket type indicating box office/door, those attendees are labeled Door; other imported tickets are labeled Pre-purchased. Imported attendees start in Waiting status. Add players who arrive later with **Add latecomer**.

## Session controls

- **Set next** highlights one active player per primary instrument group, ready for the next round. Vox and Horns are included in Other.
- **Played** moves a player to the completed state; **Restore** brings them back.
- Secondary instrument listings are additional views of the same attendee, so status changes apply in both sections.
- **Clear this session** removes current progress from this browser after a confirmation.
