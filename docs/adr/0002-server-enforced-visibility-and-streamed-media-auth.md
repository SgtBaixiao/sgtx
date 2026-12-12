# Server-Enforced Visibility Policy, Streamed Media Auth, and Decoy Secret Entry

Status: accepted

Every piece of protected content — Articles, Comments, Fengying Albums, Photos, uploaded binary images, and the Secret Space — must be authorized on the server through a single pure Visibility Policy evaluator before any metadata or bytes leave the server. Uploaded media files are stored outside `public/` and served exclusively through an authenticated streaming route (`/api/media/[id]`). Clicking the Secret Paper Ball without a Secret Space Pass returns a harmless collage decoy note rather than an error or password prompt.

## Considered Options

- **Server-gated metadata + server-streamed media + silent decoy (chosen)**: Prevents unauthorized users from guessing static image URLs, reading private comments via leaked IDs, or even discovering that a couple's sanctuary exists behind the paper ball.
- **Public static `/uploads` directory with hidden frontend routes**: Easier to serve via Nginx directly, but allows anyone with a leaked filename to fetch private album photos without authentication.
- **Password modal on Secret Paper Ball**: Explicitly advertises to every visitor that a secret locked room exists and encourages brute-force guessing.

## Consequences

- Every uploaded `media_asset` must record its owning scope (`article`, `album`, or `turntable`) so `/api/media/[id]` resolves the owning resource's Visibility Policy dynamically whenever permissions change.
- Unauthorized requests to private article slugs, private album slugs, private media IDs, or `/secret` return uniform `404` responses (no existence oracle).
- Image responses from `/api/media/[id]` use `Cache-Control: private, max-age=3600` for restricted assets (never `public`) so shared proxies never cache private photos.
