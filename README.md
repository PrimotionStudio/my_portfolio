# Martins Okanlawon · Portfolio

A minimal, black-ruled portfolio (path-style navigation, Recursive type) built with Next.js 16, React 19 and Tailwind CSS v4.

```bash
bun install
bun run dev      # http://localhost:3000
bun run build
bun run format
```

## Editing content

- **All text** (summary, services, projects, experience, contacts) lives in `src/lib/site.ts`. Bump the page's date in `PAGE_UPDATED` there when you change it; it shows as "Last updated".
- **Portrait carousel:** drop photos into `public/portraits/`. Every image there is shown, sorted by file name (`01.jpg`, `02.jpg`, ...). Portrait (4:5) photos look best.
- **Project screenshots** live in `public/projects/`.

## Blog (write from your phone)

Posts live in Postgres (Prisma 7) and are written at **`/admin`**, signed in with Google through Better Auth.

### One-time setup

1. **Google OAuth client:** Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.
   - Authorized JavaScript origins: `https://theprimotionstudio.vercel.app` (and `http://localhost:3000` for local dev).
   - Authorized redirect URIs: `https://theprimotionstudio.vercel.app/api/auth/callback/google` (and `http://localhost:3000/api/auth/callback/google`).
2. **Environment:** copy `.env.example` to `.env` and fill it in (`openssl rand -base64 32` for the secret). Add the same variables in Vercel → Settings → Environment Variables, with `BETTER_AUTH_URL=https://theprimotionstudio.vercel.app`.
3. **Tables:** `bun run db:deploy` (with `DATABASE_URL` pointing at the production database). Optional: `bun run db:seed` copies the original "Hello 👋" post into the database.
4. **Create your account:** set `GOOGLE_SIGNUP_ENABLED=true`, deploy, open `/admin` and continue with Google.
5. **Close sign-ups:** remove `GOOGLE_SIGNUP_ENABLED` (or set it to `false`) and redeploy. From then on only your existing account can sign in; any other Google account is turned away.

> While sign-ups are open, anyone who finds `/admin/login` can create an account and would be able to write posts. Keep that window to the few minutes it takes to sign in once.

### Day to day

- On your phone, open `/admin` (add it to your home screen), continue with Google, and you stay signed in for 30 days.
- **Write** → title + post → **Publish**, or **Save draft** to finish later. Drafts are only visible to you.
- Formatting buttons (Bold, Heading, List, Link…) insert Markdown for you; **Preview** shows how it will look.
- Unsaved writing is kept in the browser, so a closed tab offers to bring it back.

### Database changes

After editing `prisma/schema.prisma`: `bun run db:migrate` locally, then `bun run db:deploy` against production before (or right after) deploying.
