import { useState } from "react";
import {
  Bell,
  Package,
  ClipboardCheck,
  Megaphone,
  CheckCheck,
  Check,
} from "lucide-react";
import { btn, Button } from "./ui";
import type { StoreNotification } from "../hooks/useNotifications";

type Props = {
  notifications: StoreNotification[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
};

const category = {
  PRODUCT_ARRIVAL: {
    label: "New arrival",
    icon: Package,
    color: "text-emerald-700 bg-emerald-50",
  },
  ORDER_UPDATE: {
    label: "Order update",
    icon: ClipboardCheck,
    color: "text-blue-700 bg-blue-50",
  },
  ANNOUNCEMENT: {
    label: "ENTOTO news",
    icon: Megaphone,
    color: "text-amber-700 bg-amber-50",
  },
};

function timeAgo(value: string) {
  const date = new Date(value);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (!Number.isFinite(seconds) || seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function NotificationBell({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
}: Props) {
  const [open, setOpen] = useState(false);

  const handleNotificationClick = (notification: StoreNotification) => {
    onMarkAsRead(notification.id);
    setOpen(false);

    if (notification.href) {
      window.location.hash = notification.href.replace(/^#/, "");
    }
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative"
      >
        <Bell className="h-4 w-4" />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-medium text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-md border border-border bg-background shadow-xl">
            <div className="flex items-center justify-between border-b px-4 py-4">
              {/* <div>
                <h2 className="text-sm font-semibold">Notifications</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {unreadCount
                    ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                    : "You're all caught up"}
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllAsRead}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )} */}
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-12 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <p className="text-sm font-medium">No notifications yet</p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Updates and announcements will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const item = category[notification.type];
                  const Icon = item.icon;

                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => handleNotificationClick(notification)}
                      className={`flex w-full gap-3 border-b px-4 py-4 text-left transition-colors hover:bg-accent/50 ${
                        notification.read ? "" : "bg-muted/40"
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${item.color}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            {item.label}
                          </span>

                          {!notification.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                          )}
                        </div>

                        <p className="mt-1 text-sm font-medium">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-muted-foreground">
                          {timeAgo(notification.createdAt)}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
