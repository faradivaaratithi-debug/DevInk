import { notFound } from "next/navigation";
import { PostEditor } from "@/components/post-editor";
import { getPostBySlug } from "@/lib/posts";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: PageProps<"/posts/[slug]/edit">) {
  const { slug } = await params;
  const user = await requireUser(`/posts/${slug}/edit`);
  const post = await getPostBySlug(slug);

  if (!post || (post.authorId !== user.id && user.role !== "ADMIN")) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <PostEditor
        post={{
          id: post.id,
          title: post.title,
          content: post.content,
          coverImage: post.coverImage,
          published: post.published,
          tags: post.tags.map((tag) => tag.name),
        }}
      />
    </div>
  );
}
