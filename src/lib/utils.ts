export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/** A URL-friendly slug with a short random suffix so titles can repeat. */
export function uniqueSlug(title: string) {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${slugify(title) || "post"}-${suffix}`;
}

/** Plain-text summary of markdown content. */
export function makeExcerpt(markdown: string, length = 160) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#>*_`~\-\[\]()!]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

export function readingTime(markdown: string) {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
