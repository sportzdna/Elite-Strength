# Elite Strength - web app (PWA)

Your workbook, rebuilt as an installable web app: Home, Workout logging with rest timer, Progress charts,
Library with form videos, Upgrade ladders, 6-year Plan, Travel (bodyweight) mode, offline use, and optional
OneDrive sync. No server, no account on any third party, no ads, no cost.

All 1,264 sessions and every progression rule from the workbook are built in (+5 lb when all sets hit the top
of the range, -5 lb below the minimum, deload every 4th week, ladder upgrades, block-to-block load scaling).

## 1. Publish it (free, ~5 minutes) - pick ONE

Upload the CONTENTS of this folder (index.html, app.js, ... and the icons folder) - not the folder itself.

**GitHub Pages**
1. Sign in at github.com (free) -> New repository (e.g. `elite-strength`), Public.
2. "uploading an existing file" -> drag in all files and the `icons` folder -> Commit.
3. Settings -> Pages -> Source: "Deploy from a branch" -> main / (root) -> Save.
4. After ~1 minute your URL is `https://<your-username>.github.io/elite-strength/`

**Cloudflare Pages** - dash.cloudflare.com -> Workers & Pages -> Create -> Pages -> "Upload assets" -> drag the folder.
**Netlify** - app.netlify.com/drop -> drag the folder. (Instant URL.)

The files contain only the training programme. Your logs are never in the repo: they live in your browser
and (optionally) your own OneDrive.

## 2. Install on your phone
- iPhone / iPad: open the URL in **Safari** -> Share -> **Add to Home Screen**.
- Android: Chrome menu -> **Install app**.
- Laptop: Edge / Chrome -> install icon in the address bar.
It then opens full-screen and works offline. (Install it - iOS can clear data of sites that are not installed.)

## 3. Turn on sync across devices (optional, free, ~3 minutes, once)
Sync stores one small file, `elite-strength-data.json`, in your OneDrive under `Apps/<app name>/`.
The app asks only for the `Files.ReadWrite.AppFolder` permission, so it can see that one folder and nothing else.

1. Go to https://entra.microsoft.com (or portal.azure.com) and sign in with the Microsoft account whose OneDrive you want to use.
2. **App registrations -> New registration**. Name: `Elite Strength`.
   Supported account types: **"Accounts in any organizational directory and personal Microsoft accounts"**.
3. Redirect URI: platform **Single-page application (SPA)**, value = your app URL exactly as shown in
   *More -> Settings & Sync* (it ends with `/`). Click Register.
4. Copy the **Application (client) ID** from the Overview page.
5. In the app: *More -> Settings & Sync* -> paste the client ID -> **Save** -> **Sign in with Microsoft**.
   (Or put it in `config.js` before publishing so every device is pre-filled.)
6. Repeat step 5's sign-in on your other devices. They merge automatically: whichever record was saved last wins,
   per workout, so nothing is lost if you log on two devices.

Notes: Microsoft sign-in sessions for web apps expire after about 24 hours of inactivity; the app then shows
"Sign in to sync" and you tap once. Your log stays on the device either way.

## 4. Backup
*More -> Settings & Sync -> Export backup* saves a JSON file; *Import backup* merges it back in.

## Updating the app
Replace the files on your host. If the old version keeps showing, change `VERSION` in `sw.js` (e.g. `es-v2`).
