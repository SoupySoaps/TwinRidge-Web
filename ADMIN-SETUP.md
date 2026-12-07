# Video admin — setup

The Videos page can be managed from **/admin** (for example `https://<your-site>/admin`).
There you can add, edit, reorder and delete videos. Deleted videos go to a **Trash** tab
for 14 days, where they can be restored, then they are removed for good.

It runs on Cloudflare Pages Functions (the `functions/` folder) and stores the list in
Cloudflare Workers KV. Sign-in uses a password kept as a secret in Cloudflare, never in this repo.

## One-time setup in Cloudflare (about 5 minutes)

1. **Create the storage.** In the Cloudflare dashboard go to
   **Storage & Databases → Workers KV → Create**. Name it `twinridge-videos`.
2. **Connect it to the site.** Go to **Workers & Pages →** your TwinRidge project **→ Settings → Bindings → Add → KV namespace**.
   - Variable name: `VIDEOS` (exactly this)
   - KV namespace: `twinridge-videos`
   - Do this for **Production** (and **Preview** too if you want to try it on PR previews).
3. **Set the admin password.** Same project **→ Settings → Variables and Secrets → Add**.
   - Type: **Secret**
   - Name: `ADMIN_PASSWORD`
   - Value: a long password only your team knows (a few random words works well).
   - Again for Production (and Preview if wanted).
4. **Redeploy** so the new settings apply: **Deployments →** latest deployment **→ ⋯ → Retry deployment**.
5. Open `/admin`, sign in, and click **Import from Google Sheet** to copy the current videos over.

Until step 5, the Videos page keeps reading the Google Sheet, so nothing changes for visitors.
Once anything is saved on the admin page, the Videos page uses the admin list instead and the
sheet is no longer read.

## Good to know

- Changing `ADMIN_PASSWORD` signs everyone out. A sign-in lasts 7 days.
- Changes can take up to about a minute to show on the public page (Cloudflare caching).
- The free Cloudflare plan allows 1,000 saves a day, far more than this needs.
- How long items stay in the trash is `TRASH_DAYS` in `functions/_lib/store.js`.

## Running it locally (optional, for developers)

```
echo "ADMIN_PASSWORD=pick-a-local-password" > .dev.vars
npx wrangler pages dev . --kv VIDEOS
```
