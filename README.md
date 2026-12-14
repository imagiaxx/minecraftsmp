# GrayCastle Kingdom website (Next.js)

Minecraft SMP site: home page with a voxel castle hero, server info, voting, rank store, community and news,
plus a working forum (`/forums`) and a staff panel (`/admin`). Next.js 16 App Router, React 19, plain JavaScript.
No database library is needed: Supabase is called through its REST API.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Two modes, picked automatically from environment variables

| | Demo mode (no env vars) | Live mode (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) |
|---|---|---|
| Site content | `lib/config.js` defaults | defaults + settings saved in the admin panel |
| Forum | each visitor's own browser, seeded with sample threads | shared Supabase tables, everyone sees the same posts |
| Admin login | `admin` / `graycastle-demo` (shown on the login page) | `ADMIN_USERNAME` / `ADMIN_PASSWORD` |
| Admin edits (ranks, news, vote sites, settings) | saved in that browser only | saved to Supabase, live for every visitor |
| Players, sales, server health, console | sample data | still sample data (needs a game-server plugin/API) |

Setting `ADMIN_USERNAME` and `ADMIN_PASSWORD` replaces the demo login even without a database.
If a database is connected but no admin login is set, `/admin` stays locked.

## Deploy to Vercel

1. Put this folder in a GitHub repo (or run `npx vercel` from this folder).
2. In Vercel: **Add New → Project → import the repo**. Framework: Next.js (auto-detected). No build settings to change.
3. Deploy. With no env vars it runs in demo mode, which is ideal for a preview link.

### Going live later

1. Create a Supabase project. In **SQL Editor**, run `supabase/schema.sql`.
2. In **Project Settings → API**, copy the Project URL and the `service_role` key.
3. In Vercel **Settings → Environment Variables**, add:
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD` (a strong password)
   - `AUTH_SECRET` (any long random string, for example `openssl rand -hex 32`)
4. Redeploy. The forum header will say "Live forum" and the admin badge will say "Live database".

The service-role key is only ever used on the server (route handlers and server components). Never prefix it with `NEXT_PUBLIC_`.

## Where to change things

- `lib/config.js`: server name, IPs, versions, modes, vote sites, rewards, ranks and prices, Discord, socials, events, news, forum categories, footer links. Set `liveStatus: true` to pull the real player count from api.mcsrvstat.us.
- `logo` in `lib/config.js`: set an image URL (or put a file in `public/` and use `/logo.png`) to replace the voxel castle logo.
- `app/legal/[slug]/page.jsx`: placeholder Terms, Privacy, Refund, Store terms and Cookie pages. Replace before launch.
- `app/globals.css`: all styles (design tokens are at the top).

## Project layout

```
app/                 pages (home, forums, admin, legal) and API routes
  api/forum/...      forum REST API (live mode)
  api/admin/...      login, logout, site settings
  api/status         live player count proxy
components/          React UI (home, forum, admin, shared chrome)
lib/config.js        all site content
lib/voxel.js         canvas engine: block textures, isometric islands, sky
lib/backend.js       env detection + Supabase REST helper
lib/auth.js          signed admin session cookie
lib/forum.js         forum rules and storage (server, live mode)
lib/forumClient.js   forum store in the browser (demo) or API client (live)
supabase/schema.sql  database tables
```

## Known limits

- The forum has no spam rate limiting or account system: posters pick a display name, and a random per-browser token lets them edit their own posts. Moderators (admin login) can pin, lock, move and delete anything.
- The players, punishments, revenue charts and console in the admin panel are a mock-up until they're wired to the game server.
- The store "checkout" link goes to `storeUrl` with the rank, plan and username as query parameters; connect it to Tebex or similar.
