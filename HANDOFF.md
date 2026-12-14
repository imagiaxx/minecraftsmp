# GrayCastle Kingdom: preview handoff

**What it is:** the full website as a Next.js app, ready for Vercel. It is in **demo mode** right now:
no database is connected, so everything you see is sample data and nothing you change affects other visitors.

## Pages to look at

| Page | Path |
|---|---|
| Home (hero, server info, vote, store, community, news) | `/` |
| Forums (categories, threads, replies, search) | `/forums` |
| Staff panel sign-in | `/admin/login` |
| Staff panel | `/admin` |
| Legal placeholders | `/legal/terms`, `/legal/privacy`, `/legal/refunds`, `/legal/store-terms`, `/legal/cookies` |

## Demo login (staff panel)

- **Username:** `admin`
- **Password:** `graycastle-demo`

The login page shows these with a "Fill in" button. They stop working as soon as a real
`ADMIN_USERNAME` / `ADMIN_PASSWORD` (or a database) is configured on Vercel.

## Things to try

- Copy the server IP from the hero, switch Java/Bedrock join steps, tick vote sites, open a rank checkout.
- Forums: set a forum name, start a thread, reply, quote, edit, delete. As staff in demo mode you can also pin, lock and move threads.
- Staff panel: change a rank price or the server name under **Site settings**, then open the site in the same browser to see it applied. Ban or mute a sample player, try `list`, `kick <name>` or `tps` in the console.

## What's real vs sample (demo mode)

- **Real UI and logic:** every page, the forum, the admin editing, login and sessions.
- **Saved per browser only:** forum posts and admin edits. Clearing browser data resets them.
- **Sample data:** player count, players list, punishments, revenue, server health, console output, Discord member counts, top voters, events, news posts.
- **Placeholders:** server IP `play.example.net`, store and vote links, social handles, legal text.

## To go live

Add Supabase and admin env vars in Vercel and redeploy. Steps are in `README.md` → "Going live later".
