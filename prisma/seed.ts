import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const unsplash = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=80&auto=format&fit=crop`;

const users = [
  {
    id: "seed-user-ayesha",
    name: "Ayesha Rahman",
    email: "ayesha@example.com",
    bio: "Frontend engineer in Dhaka. I write about React, CSS and accessibility.",
  },
  {
    id: "seed-user-tanvir",
    name: "Tanvir Hasan",
    email: "tanvir@example.com",
    bio: "Backend developer who loves Postgres, Node.js and clean APIs.",
  },
  {
    id: "seed-user-nusrat",
    name: "Nusrat Jahan",
    email: "nusrat@example.com",
    bio: "CS student and open-source contributor. Learning in public.",
  },
];

const posts = [
  {
    authorId: "seed-user-ayesha",
    title: "Understanding React Server Components",
    tags: ["react", "nextjs"],
    cover: unsplash("photo-1633356122544-f134324a6cee"),
    content: `Server Components let you render parts of your UI **on the server** and send only the result to the browser.

## Why it matters

- Less JavaScript shipped to the client
- Direct access to the database from your components
- Secrets never leave the server

## A tiny example

\`\`\`tsx
export default async function Posts() {
  const posts = await prisma.post.findMany();
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}
\`\`\`

Use \`"use client"\` only for the interactive parts: buttons, forms and anything that needs state.`,
  },
  {
    authorId: "seed-user-tanvir",
    title: "Designing a Clean REST API in Next.js",
    tags: ["nextjs", "api", "backend"],
    cover: unsplash("photo-1555066931-4365d14bab8c"),
    content: `Route handlers in the App Router make it easy to build a REST API right next to your UI.

## Conventions I follow

| Method | Route | Purpose |
| ------ | ----- | ------- |
| GET | /api/posts | List posts |
| POST | /api/posts | Create a post |
| PATCH | /api/posts/:id | Update a post |
| DELETE | /api/posts/:id | Delete a post |

## Validate every input

\`\`\`ts
const input = postSchema.parse(await request.json());
\`\`\`

With **Zod**, invalid data never reaches your database, and you can return a friendly \`400\` error.`,
  },
  {
    authorId: "seed-user-nusrat",
    title: "My First Internship: What I Wish I Knew",
    tags: ["career", "beginners"],
    cover: unsplash("photo-1522071820081-009f0129c71c"),
    content: `Landing my first internship in Dhaka was exciting and a little scary. Here is what I learned.

1. **Ask questions early.** Nobody expects you to know everything.
2. **Read the codebase** before writing new code.
3. **Learn Git properly**: branches, pull requests and resolving conflicts.
4. **Write things down.** A simple notes file saves hours.

> The best interns are not the ones who know the most, but the ones who learn the fastest.

Good luck with your applications!`,
  },
  {
    authorId: "seed-user-tanvir",
    title: "Prisma + PostgreSQL: A Beginner's Guide",
    tags: ["database", "backend", "beginners"],
    cover: unsplash("photo-1544383835-bda2bc66a55d"),
    content: `Prisma is a type-safe ORM for Node.js and TypeScript.

## Define your schema

\`\`\`prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  published Boolean  @default(false)
  createdAt DateTime @default(now())
}
\`\`\`

## Run a migration

\`\`\`bash
npx prisma migrate dev --name init
\`\`\`

Now you get autocompletion for every query. No more typos in SQL strings!`,
  },
  {
    authorId: "seed-user-ayesha",
    title: "Tailwind CSS Tips for Cleaner Components",
    tags: ["css", "tailwind"],
    cover: unsplash("photo-1507721999472-8ed4421c4af2"),
    content: `Tailwind is fast to write, but class lists can get long. A few habits help:

- Extract repeated class strings into a constant
- Build small components instead of copying markup
- Use a \`cn()\` helper to merge conditional classes

\`\`\`ts
export function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
\`\`\`

Keep it simple and your future self will thank you.`,
  },
  {
    authorId: "seed-user-nusrat",
    title: "Google Sign-In with Better Auth in 10 Minutes",
    tags: ["auth", "nextjs"],
    cover: unsplash("photo-1614064641938-3bbee52942c7"),
    content: `Authentication sounds hard, but with **Better Auth** it takes only a few files.

## 1. Configure the server

\`\`\`ts
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! },
  },
});
\`\`\`

## 2. Add the route handler

\`\`\`ts
export const { GET, POST } = toNextJsHandler(auth);
\`\`\`

## 3. Sign in from the client

\`\`\`ts
authClient.signIn.social({ provider: "google" });
\`\`\`

That's it! Sessions are stored in your database and protected with secure cookies.`,
  },
  {
    authorId: "seed-user-ayesha",
    title: "Accessibility Basics Every Developer Should Know",
    tags: ["accessibility", "css"],
    cover: null,
    content: `Accessible websites work for everyone. Start with these basics:

- Use real \`<button>\` and \`<a>\` elements
- Every image needs meaningful \`alt\` text (or \`alt=""\` if decorative)
- Make sure text has enough color contrast
- Everything should work with a keyboard

Test by unplugging your mouse for five minutes. You will learn a lot!`,
  },
  {
    authorId: "seed-user-tanvir",
    title: "Deploying a Next.js App to Vercel",
    tags: ["nextjs", "deployment"],
    cover: unsplash("photo-1451187580459-43490279c0fa"),
    content: `Vercel makes deployment almost effortless.

1. Push your code to GitHub
2. Import the repository on vercel.com
3. Add your environment variables
4. Click **Deploy**

Every push to \`main\` now deploys automatically, and every pull request gets its own preview URL.`,
  },
];

const comments = [
  "Great explanation, thanks for sharing!",
  "This helped me a lot with my project.",
  "Could you write a follow-up on this topic?",
  "Bookmarked for later. Very clear.",
];

async function main() {
  console.log("Seeding database…");

  for (const user of users) {
    await prisma.user.upsert({ where: { id: user.id }, update: user, create: user });
  }

  for (const [index, post] of posts.entries()) {
    const slug = post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const excerpt = post.content.replace(/[#*`>|\-]/g, "").replace(/\s+/g, " ").trim().slice(0, 157) + "…";
    // Spread publish dates over the past few weeks so ordering looks natural.
    const publishedAt = new Date(Date.now() - index * 3 * 24 * 60 * 60 * 1000);

    const data = {
      title: post.title,
      content: post.content,
      excerpt,
      coverImage: post.cover,
      published: true,
      publishedAt,
      authorId: post.authorId,
    };

    const saved = await prisma.post.upsert({
      where: { slug },
      update: { ...data, tags: { set: [] } },
      create: { ...data, slug },
    });

    await prisma.post.update({
      where: { id: saved.id },
      data: {
        tags: {
          connectOrCreate: post.tags.map((name) => ({ where: { name }, create: { name } })),
        },
      },
    });

    // Every other user likes the post, and some leave a comment.
    await prisma.comment.deleteMany({
      where: { postId: saved.id, authorId: { in: users.map((user) => user.id) } },
    });
    const others = users.filter((user) => user.id !== post.authorId);
    for (const [i, user] of others.entries()) {
      await prisma.like.upsert({
        where: { userId_postId: { userId: user.id, postId: saved.id } },
        update: {},
        create: { userId: user.id, postId: saved.id },
      });
      if ((index + i) % 2 === 0) {
        await prisma.comment.create({
          data: { content: comments[(index + i) % comments.length], postId: saved.id, authorId: user.id },
        });
      }
    }
  }

  console.log(`Seeded ${users.length} users and ${posts.length} posts.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
