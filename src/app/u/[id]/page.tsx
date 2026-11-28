import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { PostGrid } from "@/components/post-card";
import { getPostsByAuthor } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

function getAuthor(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, image: true, bio: true, createdAt: true },
  });
}

export async function generateMetadata({ params }: PageProps<"/u/[id]">): Promise<Metadata> {
  const { id } = await params;
  const author = await getAuthor(id);
  return { title: author?.name ?? "User not found" };
}

export default async function ProfilePage({ params }: PageProps<"/u/[id]">) {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) notFound();

  const posts = await getPostsByAuthor(author.id);

  return (
    <div className="space-y-10">
      <section className="flex flex-col items-center gap-4 rounded-xl border border-zinc-200 bg-white p-8 text-center">
        <Avatar name={author.name} image={author.image} size={96} />
        <div>
          <h1 className="text-2xl font-bold">{author.name}</h1>
          {author.bio && <p className="mt-2 max-w-md text-zinc-600">{author.bio}</p>}
          <p className="mt-2 text-sm text-zinc-500">
            Joined {formatDate(author.createdAt)} · {posts.length} post{posts.length === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <PostGrid posts={posts} empty={`${author.name} hasn't published anything yet.`} />
    </div>
  );
}
