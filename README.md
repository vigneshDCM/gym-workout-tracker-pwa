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
3. Build command: `npm run build`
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
- **Move to built-in**: on **Add exercise**, tap **Move custom exercises to built-in** to move the logged sets of a custom exercise to a built-in one. The app suggests a match by name; the user picks, sees a preview (drawing, muscles and steps) and confirms. The custom exercise is then removed.
- **Exercise details**: every built-in exercise has a looping drawing. Tap it to see the movement larger, with steps and the muscles worked. Drawings are stored with the app, so they work offline.
- **Log sets**: previous bests, last session, large +/− controls, save, edit, delete with undo.
- **Rest day**: log a walk (minutes, optional distance) or stretching (minutes, which stretches) from Today. These do not count as gym attendance or sets.
- **Walk stopwatch**: on **Log walk**, tap **Start**, then **Stop** to fill in the minutes, or **Stop and save**. It keeps counting when the app is minimized or killed. While it runs, a notification shows the start time and the minutes walked when the app was last left; tap it to return. Web apps cannot show a ticking clock in a notification. On iPhone this needs iOS 16.4 or later, the app on the Home Screen, and notifications allowed.
- **History**: workouts by date, plus a per-exercise view. Days with a walk or stretching get a blue dot, and weekly totals are shown. A front and back body diagram fills the muscle groups trained in the week (Monday to Sunday) of the selected day.
- **Weight**: log body weight (and body fat %, if measured), then set a goal weight. The app shows a goal date, a chart and a week-by-week plan with weight, body fat % and fat lost. See **How the weight plan is worked out**.
- **Settings**: export/import CSV. Export uses the iOS share sheet when the browser supports sharing files, so you can save to Files. The app version is shown at the bottom; it comes from `version` in `package.json`.

Backup file name: `gym-backup-YYYY-MM-DD.csv`.

Storage keys:

- `gym.v1.exercises`
- `gym.v1.sets`
- `gym.v1.activities` (walks and stretching)
- `gym.v1.body` (body weights and the weight goal)
- `gym.v1.walkTimer` (the walk being timed; not in the CSV)
- `gym.v1.meta` (last export date and install-hint flag)

If a save fails (quota or corrupted data), the app keeps existing data and shows an error.

## How the weight plan is worked out

The maths is in `src/domain/bodyWeight.ts`. All body fat figures are estimates, not medical advice.

- **Pace**: each week changes by a share of current body weight, so loss slows as the user gets lighter. Easy is 0.25%, Steady 0.5%, Fast 0.75%, never more than 0.9 kg a week. Goals to gain use half of that.
- **Forecast**: starts today from the latest weigh-in, so it updates with every entry. After 2 weeks and 3 entries, the user's own recent rate and goal date are shown too.
- **Body fat**: starts from the last measured value. Without one, it is estimated from BMI, age and sex (Deurenberg formula). About 75% of weight lost is counted as fat. Not shown for goals to gain.
- **Limits**: adults only, and a goal to lose cannot go below a BMI of 18.5.

## Exercise content credits

- Drawings in `public/exercise-art`: adapted from [Everkinetic](https://github.com/everkinetic/data) and [Workout Guide](https://github.com/bryllim/workout-guide) by Bryl Lim, CC BY-SA 4.0. Changes are listed in `public/exercise-art/LICENSE.txt`.
- Steps in `src/data/exerciseGuides.json`: edited from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain). Its photos are not used because their copyright is unclear.

## Data stays on the phone

Clearing Safari website data deletes workouts. Export a CSV from Settings regularly. The app reminds you if the last export is more than 7 days old.
