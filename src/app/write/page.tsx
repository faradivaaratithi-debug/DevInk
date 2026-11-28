import { PostEditor } from "@/components/post-editor";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Write a post" };

export default async function WritePage() {
  await requireUser("/write");

  return (
    <div className="mx-auto max-w-3xl">
      <PostEditor />
    </div>
  );
}
