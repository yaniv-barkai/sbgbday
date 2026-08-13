# A22 Studio — After Dark RSVP

Crumpled-paper invitation site for WhatsApp sharing. Guests RSVP on the home page; you view responses on a private admin URL.

## Features

- Invite page with After Dark flyer artwork, paper texture, and RSVP form
- Responses: **Coming** (with guest count), **Maybe**, or **Can’t make it**
- Guests can **update** their RSVP later via a private edit link (saved on the same phone)
- Admin guest list with Coming / Maybe / Declined counts and total headcount

## Setup

### 1. Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql)
3. Copy **Project URL** and **service_role** key from **Settings → API**

### 2. Environment

```bash
cp .env.local.example .env.local
```

Fill in:

```
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Never commit `.env.local` or expose the service role key in the browser.

### 3. Assets & copy

- Invite artwork lives at [`public/invite.jpg`](public/invite.jpg); paper texture at [`public/paper.jpg`](public/paper.jpg)
- Edit party date / time / location in [`src/lib/party.ts`](src/lib/party.ts)

### 4. Run locally

```bash
npm install
npm run dev
```

- Invite: [http://localhost:3000](http://localhost:3000)
- Admin (bookmark privately): [http://localhost:3000/check-my-guests](http://localhost:3000/check-my-guests)

## Deploy on Vercel

1. Push this repo to GitHub
2. Import the project on [vercel.com](https://vercel.com)
3. Add the same env vars (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`)
4. Deploy

Share **`https://YOUR_APP.vercel.app/`** in WhatsApp groups.  
Bookmark the admin URL privately — do **not** post it in the group.

WhatsApp link previews use Open Graph metadata (title + `invite.jpg`).

## Admin path

Default admin route: `/check-my-guests`  
Change it by renaming the folder under `src/app/` and updating `ADMIN_PATH` in `src/lib/party.ts` if you reference it elsewhere.

## Tech

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase Postgres (server-only service role)
- Zod validation on POST / PATCH `/api/rsvp`
