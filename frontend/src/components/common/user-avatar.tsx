import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/types";

/** "Nguyễn Minh Tuấn" → "NT" (chữ đầu của họ + tên) */
function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.charAt(0) ?? "";
  const last = words.length > 1 ? words.at(-1)!.charAt(0) : "";
  return (first + last).toUpperCase();
}

export function UserAvatar({ user, className, online }: { user: Pick<User, "name" | "email" | "avatarUrl">; className?: string; online?: boolean }) {
  return (
    <span className="relative shrink-0">
      <Avatar className={className}>
        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback className="bg-primary font-heading font-semibold text-on-primary">
          {getInitials(user.name ?? user.email)}
        </AvatarFallback>
      </Avatar>
      {online && (
        <span
          className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-surface-lowest bg-success"
          aria-hidden
        />
      )}
    </span>
  );
}
