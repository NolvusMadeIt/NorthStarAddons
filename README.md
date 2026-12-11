# North Star Addons

The website for **NorthStarUI** and **North Star Guides** by Nolvus: addon pages, UI presets, custom guides, a bug tracker and feature requests backed by this repository's GitHub issues, and an admin panel.

- Next.js App Router on Vercel, Supabase (Postgres, Auth with Discord, Storage).
- `supabase/*.sql`: schema, row level security, functions and seed content.
- Server-only environment: `GITHUB_TOKEN` (creates issues/comments in `GITHUB_REPO`). Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Admins
The owner's Discord account becomes an admin automatically on first sign-in (Discord ID listed in `public.site_owner_ids`). Admins can promote others from Admin Panel → Community Moderation → Members & roles.
