# SitaraVani — Modern Vedic Love & Relationship Astrology

A modern, responsive Vedic Love & Relationship Astrology web application featuring:
- Centered **Start Consultation** portal with live popping question bubbles
- Human-like conversational astrologers (**Acharya Raghav Shastri**, **Tarot Meera Devi**, **Pandit Vikram Joshi**)
- Automatic boyfriend/girlfriend name detection & Vedic **Naam Rashi** reading
- Private **Astrologer Live Reply Desk** (`/admin` or `/admin.html`) with pre-template messages, live manual takeover toggle, and 1-click chat export
- Zero external build dependencies — runs locally with Node.js and deploys directly from GitHub to Vercel.

---

## Run Locally

```bash
npm start
```

- **User Website:** `http://127.0.0.1:3000`
- **Astrologer Live Desk:** `http://127.0.0.1:3000/admin.html`

---

## Deploy on Vercel via GitHub

1. Create a new repository on [GitHub](https://github.com/new) (e.g. `sitaravani-astro`).
2. Push this folder to your GitHub repo:
   ```bash
   git remote add origin https://github.com/<YOUR-USERNAME>/sitaravani-astro.git
   git push -u origin main
   ```
3. Go to [vercel.com/new](https://vercel.com/new), import your `sitaravani-astro` GitHub repository, and click **Deploy** (no build command or extra settings needed).
4. Once live:
   - **Public Website:** `https://your-project.vercel.app/`
   - **Your Private Astrologer Desk:** `https://your-project.vercel.app/admin`

### Optional: Permanent Cloud Chat History on Vercel
By default on Vercel, chats work immediately using serverless `/tmp` storage. For **100% permanent cloud storage** across cold starts:
1. Open your Vercel project → **Storage** → **Create Database** → choose **Upstash Redis** (Free tier).
2. Connect it to your project and redeploy.
3. SitaraVani's `api/index.js` automatically detects `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` and saves all chats & templates permanently in Redis!
