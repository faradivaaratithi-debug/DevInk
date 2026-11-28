# DevInk ✍️

A full-stack blogging platform for developers. Sign in with Google, write posts in Markdown, and like, comment on and bookmark other people's articles.

**Tech stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL · Prisma 7 · Better Auth (Google OAuth) · Zod

## Features

- **Google authentication** with database sessions (Better Auth)
- **Protected routes**: a proxy (middleware) redirects guests, and every page and API route also checks the session on the server
- **Role-based access**: authors manage their own posts and comments; `ADMIN` users can manage everything
- **Posts CRUD** with a Markdown editor, live preview, drafts, tags and cover images
- **Syntax highlighting** and GitHub-flavoured Markdown (tables, task lists)
- **Likes, bookmarks and comments** with optimistic UI updates
- **Search, tag filters and pagination** on the home feed
- **Dashboard** with stats, your posts and drafts, and saved posts
- **Public author profiles** and editable profile settings
- **REST API** with input validation and consistent JSON errors
- **SEO**: dynamic metadata, Open Graph tags, `sitemap.xml` and `robots.txt`
- Responsive layout, plus loading, error and 404 pages

## Project structure

```
prisma/
  schema.prisma        # Database models
  seed.ts              # Demo users and posts
  migrations/          # SQL migrations
src/
  app/                 # Pages and API routes (App Router)
    api/               # REST endpoints
    posts/[slug]/      # Post page and editor
    dashboard/ settings/ write/ u/[id]/ tags/ sign-in/
  components/          # Reusable UI components
  lib/
    auth.ts            # Better Auth server config
    auth-client.ts     # Better Auth browser client
    session.ts         # getCurrentUser / requireUser helpers
    posts.ts           # Data-access functions for posts
    api.ts             # Route handler helpers (errors, auth checks)
    validations.ts     # Zod schemas
    prisma.ts          # Prisma client
  proxy.ts             # Redirects guests away from private pages
```

## REST API

| Method | Endpoint                    | Auth          | Description                       |
| ------ | --------------------------- | ------------- | --------------------------------- |
| GET    | `/api/posts?q=&tag=&page=`  | –             | List published posts              |
| POST   | `/api/posts`                | User          | Create a post                     |
| GET    | `/api/posts/:id`            | –             | Get a published post              |
| PATCH  | `/api/posts/:id`            | Owner / admin | Update a post                     |
| DELETE | `/api/posts/:id`            | Owner / admin | Delete a post                     |
| POST   | `/api/posts/:id/like`       | User          | Like or unlike a post             |
| POST   | `/api/posts/:id/bookmark`   | User          | Bookmark or un-bookmark a post    |
| GET    | `/api/posts/:id/comments`   | –             | List comments                     |
| POST   | `/api/posts/:id/comments`   | User          | Add a comment                     |
| DELETE | `/api/comments/:id`         | Owner / admin | Delete a comment                  |
| GET    | `/api/me`                   | User          | Get your profile                  |
| PATCH  | `/api/me`                   | User          | Update your name and bio          |
| \*     | `/api/auth/*`               | –             | Better Auth (sign in / sign out)  |

## Getting started (local)

**Requirements:** Node.js 20 or newer.

```bash
npm install
cp .env.example .env          # then fill in the values (see below)
npm run db:start              # starts a local Postgres (Prisma dev server)
npx prisma migrate dev        # creates the tables
npm run db:seed               # adds demo users and posts
npm run dev                   # http://localhost:3000
```

> `npm run db:start` prints a `postgres://…` URL. If it differs from the one in `.env`, copy it into `DATABASE_URL`.

### Set up Google sign-in

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create a project.
2. Go to **APIs & Services → OAuth consent screen**, choose **External**, and fill in the app name and your email.
3. Go to **Credentials → Create credentials → OAuth client ID → Web application**.
4. Add these values:
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
5. Copy the **Client ID** and **Client secret** into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`, then restart `npm run dev`.

### Make yourself an admin (optional)

After signing in once, run `npm run db:studio`, open the `user` table and change your `role` to `ADMIN`.

## Deploying to Vercel

1. **Create a database.** Make a free Postgres database on [Neon](https://neon.tech) and copy its connection string.
2. **Push to GitHub.**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/devink.git
   git push -u origin main
   ```
3. **Import the repository** on [vercel.com/new](https://vercel.com/new) and add these environment variables:

   | Name                   | Value                                       |
   | ---------------------- | ------------------------------------------- |
   | `DATABASE_URL`         | Your Neon connection string                 |
   | `BETTER_AUTH_SECRET`   | A new random string (32+ characters)        |
   | `BETTER_AUTH_URL`      | `https://<your-app>.vercel.app`             |
   | `GOOGLE_CLIENT_ID`     | From Google Cloud Console                   |
   | `GOOGLE_CLIENT_SECRET` | From Google Cloud Console                   |

   Don't set `DATABASE_POOL_MAX` in production.

4. **Deploy.** The `vercel-build` script generates the Prisma client, applies migrations to Neon, and builds the app.
5. **Update Google OAuth.** In your OAuth client, add `https://<your-app>.vercel.app` as an origin and `https://<your-app>.vercel.app/api/auth/callback/google` as a redirect URI.
6. *(Optional)* To add the demo users and posts, set `SEED_DEMO_DATA=true` in Vercel and redeploy. Remove the variable afterwards so later deploys don't reset the demo posts.

## Scripts

| Script               | What it does                                  |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Start the development server                  |
| `npm run build`      | Production build                              |
| `npm run lint`       | Run ESLint                                    |
| `npm run db:start`   | Start the local Prisma Postgres server        |
| `npm run db:migrate` | Create or apply migrations in development     |
| `npm run db:deploy`  | Apply migrations in production                |
| `npm run db:seed`    | Seed demo data                                |
| `npm run db:studio`  | Open Prisma Studio to browse the database     |
