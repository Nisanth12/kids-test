# Kids Test

Free, static test app for school kids. No backend, no database.

## Run locally
    npm install
    npm run dev

## Make a test
1. Open the site, tap **Create Test**.
2. Add a title, optional timer, and the question images.
3. Pick the correct answer (A–D) and marks for each question.
4. Tap **Export test file**. This downloads `<title>.json`.

## Share a test
**Option A – send the file.** Send the `.json` on WhatsApp/email. Students open the site, tap **Open Test File**, and start.

**Option B – publish a link.**
1. Put the file in `public/tests/` (GitHub web: *Add file → Upload files*).
2. Add a line to `public/tests/index.json`: `{ "id": "<file name without .json>", "title": "<title>" }`
3. Commit. The site redeploys in about a minute.
4. Link: `https://<user>.github.io/kids-test/#/t/<id>`

## Deploy
Push to `main`. GitHub Actions builds and publishes to GitHub Pages
(Settings → Pages → Source: GitHub Actions). In `vite.config.js`, `base` must equal your repo name.
