# Kids Test

Free, static test app for school kids. No backend, no database.

## Run locally
    npm install
    npm run dev

## Create a test (Home → Create test)
- **From image:** upload question images, pick the correct answer (A–D) and marks.
- **Manual:** type questions. Each question is single choice (radio), multiple choice (checkboxes) or a text answer. Use + and the bin icon on the right to add/delete questions and options.
- **AI from image:** upload a photo of a test. AI reads the questions, options and answers, then opens them for review. Questions marked "Check this" need a look.

Every editor has **Save draft**, **Preview** and **Save test file**.
Drafts and ready tests are listed under **My tests** on the Home page (Preview / Generate test / Edit / Delete). They are stored in this browser only, so use **Save test file** to keep a copy.

## AI setup
1. Create a Google Gemini API key in Google AI Studio.
2. Paste it on the "AI from image" page. It is saved only in your browser.
3. The model name is editable. Model names change often, so check AI Studio if a model stops working.
The image is sent to Google to be read. Do not upload student names or photos.

## Share a test
**Option A – send the file.** Send the `.json` by WhatsApp/email. Students open the site, tap **Start test with test file**.

**Option B – publish a link.**
1. Put the file in `public/tests/` (GitHub web: *Add file → Upload files*).
2. Add `{ "id": "<file name without .json>", "title": "<title>" }` to `public/tests/index.json`.
3. Commit. The site redeploys in about a minute.
4. Link: `https://<user>.github.io/kids-test/#/t/<id>`

## Test file format
Old files (image + `correct` A–D only) still work. New types: `single`, `multiple`, `text`. See `public/tests/sample-mixed.json`.

## Deploy
Push to `main`. GitHub Actions builds and publishes to GitHub Pages
(Settings → Pages → Source: GitHub Actions). In `vite.config.js`, `base` must equal your repo name.
