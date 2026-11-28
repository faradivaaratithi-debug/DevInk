import { z } from "zod";

export const postSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(120),
  content: z.string().trim().min(20, "Content must be at least 20 characters."),
  coverImage: z.union([z.url("Cover image must be a valid URL."), z.literal("")]).optional(),
  tags: z
    .array(z.string().trim().toLowerCase().min(1).max(24))
    .max(5, "Use at most 5 tags.")
    .default([]),
  published: z.boolean().default(false),
});

export const postUpdateSchema = postSchema.partial();

export const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty.").max(1000),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(50),
  bio: z.string().trim().max(200, "Bio must be at most 200 characters.").optional(),
});

export type PostInput = z.infer<typeof postSchema>;
