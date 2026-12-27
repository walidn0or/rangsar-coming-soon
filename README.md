# Rangsar — The Awakening

A responsive launch page featuring the supplied Rangsar logo, brand-color orbits, pointer-reactive details, and a countdown to **1 January 2027 at 00:00 Kabul time** (`2026-12-31T19:30:00Z`).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Enable launch mode

Set `COMING_SOON=true` in `.env.local` for development, then restart the dev server. For production, set it in the hosting environment before building or redeploying.

Set `NEXT_PUBLIC_SITE_URL` to the deployed site URL in production so Open Graph and Twitter previews use absolute logo URLs, for example `NEXT_PUBLIC_SITE_URL=https://your-domain.com`.

While the flag is enabled, the launch page appears on the home route and [proxy.ts](./proxy.ts) redirects other page routes there. At midnight Kabul time, the home page and other routes automatically become available, even if the flag remains enabled. Remove the flag to disable launch mode before then.
