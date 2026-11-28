import Image from "next/image";
import { cn } from "@/lib/utils";

type AvatarProps = {
  name: string;
  image?: string | null;
  size?: number;
  className?: string;
};

export function Avatar({ name, image, size = 32, className }: AvatarProps) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name}
        width={size}
        height={size}
        className={cn("rounded-full object-cover", className)}
      />
    );
  }

  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700",
        className,
      )}
    >
      {initials}
    </span>
  );
}
