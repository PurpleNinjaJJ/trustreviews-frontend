# trustreviews.io — frontend

Static mirror of the live trustreviews.io site (Cloudflare Pages project `dummytrustreview-v2-014`).

- Every push to `main` deploys the repo root to Cloudflare Pages through `.github/workflows/deploy.yml`.
- Requires repo secrets `CLOUDFLARE_API_TOKEN` (Pages:Edit) and `CLOUDFLARE_ACCOUNT_ID`.
- The site is served from `trustreviews.io` / `www.trustreviews.io` (CNAME → `dummytrustreview-v2-014.pages.dev`).
- `assets/`, `sdk/` and `widget/` are the site's own JavaScript; `sdk/trustreviews.js` is the public SDK.
- Backend calls go to same-origin `/api/*`, now served by the VPS service in the `trustreviews-backend` repo.
