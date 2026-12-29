"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BellIcon, CheckCheckIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NOTIFICATION_ICONS } from "@/config/notification";
import { cn } from "@/lib/utils";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/services/admin-ops.service";
import type { AdminNotification } from "@/types";
import { formatRelativeTime } from "@/utils/date";
import { useNotificationPolling } from "./use-notification-polling";

function NotificationList({ onOpenItem }: { onOpenItem: (n: AdminNotification) => void }) {
  const { data, isFetching, isError, refetch } = useGetNotificationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  if (!data && isFetching) {
    return (
      <div className="flex justify-center py-10">
        <Loader2Icon className="text-primary size-5 animate-spin" aria-hidden />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-sm">
        <p className="text-on-surface-variant">Không tải được thông báo</p>
        <Button variant="outline" className="h-9" onClick={() => void refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }
  if (!data || data.items.length === 0) {
    return (
      <p className="text-on-surface-variant py-10 text-center text-sm">Chưa có thông báo nào</p>
    );
  }

  return (
    <ul className="max-h-[min(28rem,70vh)] overflow-y-auto">
      {data.items.map((n) => {
        const { icon: Icon, className } =
          NOTIFICATION_ICONS[n.type] ?? NOTIFICATION_ICONS.ORDER_CREATED;
        return (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => onOpenItem(n)}
              className={cn(
                "hover:bg-surface-low focus-visible:bg-surface-low flex w-full gap-3 px-4 py-3 text-left outline-none",
                !n.isRead && "bg-primary/5",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                  className,
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn("text-on-surface text-sm", !n.isRead && "font-semibold")}>
                  {n.title}
                </span>
                {n.body && (
                  <span className="text-on-surface-variant line-clamp-2 text-xs">{n.body}</span>
                )}
                <span className="text-on-surface-variant text-xs">
                  {formatRelativeTime(n.createdAt)}
                </span>
              </span>
              {!n.isRead && (
                <span
                  className="bg-primary mt-2 size-2 shrink-0 rounded-full"
                  aria-label="Chưa đọc"
                />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Chuông thông báo trên thanh trên trang quản trị */
export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { unread, refetch } = useNotificationPolling();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll, { isLoading: isMarkingAll }] = useMarkAllNotificationsReadMutation();

  const openItem = (n: AdminNotification) => {
    if (!n.isRead) void markRead(n.id);
    setOpen(false);
    if (n.link) router.push(n.link);
  };

  const label = unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo";

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void refetch();
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" className="relative size-11" aria-label={label} title="Thông báo">
          <BellIcon aria-hidden />
          {unread > 0 && (
            <span
              aria-hidden
              className="bg-destructive absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold text-white tabular-nums"
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(24rem,calc(100vw-2rem))] p-0">
        <div className="border-outline-variant flex items-center justify-between gap-2 border-b px-4 py-2">
          <p className="typo-title-sm">Thông báo</p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              className="h-9 px-2 text-xs"
              disabled={unread === 0 || isMarkingAll}
              onClick={() => void markAll()}
            >
              <CheckCheckIcon aria-hidden />
              Đọc hết
            </Button>
          </div>
        </div>
        {open && <NotificationList onOpenItem={openItem} />}
      </PopoverContent>
    </Popover>
  );
}
