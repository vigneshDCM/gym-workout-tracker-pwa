# Gym Tracker

Offline gym workout tracker. Single user, no login, no backend. All data stays in `localStorage` on the device.

Built as an installable PWA for one-handed iPhone use.

## Local run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Other scripts:

```bash
npm test        # unit tests
npm run build   # typecheck + production build
npm run preview # serve the production build locally
```

The service worker and install flow work on the production build (`npm run build && npm run preview`), not always on the Vite dev server.

## Free HTTPS deployment

iPhone PWAs need HTTPS (localhost is fine for development). Two free options:

### Cloudflare Pages

1. Push this repo to GitHub.
2. In Cloudflare Dashboard, go to **Workers & Pages** → **Create** → **Pages** → connect the repo.
3. Build command: `npm test && npm run build` (set in `netlify.toml`)
4. Output directory: `dist`
5. Deploy. Cloudflare serves HTTPS automatically.

`public/_redirects` is copied into `dist` so client routes keep working.

### Netlify

1. Push this repo to GitHub.
2. In Netlify, **Add new site** → import the repo.
3. Build command: `npm test && npm run build` (set in `netlify.toml`)
4. Publish directory: `dist`
5. Deploy.

You can also drag the `dist` folder onto [Netlify Drop](https://app.netlify.com/drop) after `npm run build`.

## Install on iPhone

1. Open the HTTPS URL in **Safari** (Chrome on iOS cannot add PWAs to the Home Screen).
2. Tap the **Share** button.
3. Tap **Add to Home Screen**.
4. Confirm the name **Gym Tracker** and tap **Add**.
5. Open the app from the Home Screen icon. It should run full-screen without Safari chrome.

The app stays in portrait. If the phone is turned sideways, the layout remains portrait so you can keep logging.

If you are not already in standalone mode, the app shows a dismissible hint: Share → Add to Home Screen.

## Using the app

- **Today**: exercises logged today. **Add exercise** opens the picker.
- **Custom exercises**: after adding one, tap **Edit** on the picker, log, or history screen to change its name or muscle group.
- **Log sets**: previous bests, last session, large +/− controls, save, edit, delete with undo.
- **History**: workouts by date, plus a per-exercise view. A front and back body diagram fills the muscle groups trained in the week (Monday to Sunday) of the selected day.
- **Settings**: export/import CSV. Export uses the iOS share sheet when the browser supports sharing files, so you can save to Files.

Backup file name: `gym-backup-YYYY-MM-DD.csv`.

Storage keys:

- `gym.v1.exercises`
- `gym.v1.sets`
- `gym.v1.meta` (last export date and install-hint flag)

If a save fails (quota or corrupted data), the app keeps existing data and shows an error.

## Data stays on the phone

Clearing Safari website data deletes workouts. Export a CSV from Settings regularly. The app reminds you if the last export is more than 7 days old.
