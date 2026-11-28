import Link from "next/link";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
};

export function Pagination({ page, totalPages, searchParams }: PaginationProps) {
  if (totalPages <= 1) return null;

  function hrefFor(target: number) {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => value && params.set(key, value));
    params.set("page", String(target));
    return `/?${params.toString()}`;
  }

  const linkClass = "rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm hover:bg-zinc-50";
  const disabledClass = "pointer-events-none opacity-40";

  return (
    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Pagination">
      <Link href={hrefFor(page - 1)} className={cn(linkClass, page <= 1 && disabledClass)}>
        ← Previous
      </Link>
      <span className="text-sm text-zinc-600">
        Page {page} of {totalPages}
      </span>
      <Link href={hrefFor(page + 1)} className={cn(linkClass, page >= totalPages && disabledClass)}>
        Next →
      </Link>
    </nav>
  );
}
