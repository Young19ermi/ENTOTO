import { useState } from "react";
import {
  Bell,
  Package,
  ShoppingBag,
  Megaphone,
  ArrowUpRight,
} from "lucide-react";
import type { StoreNotification } from "../hooks/useNotifications";

type Filter = "ALL" | "ORDER_UPDATE" | "PRODUCT_ARRIVAL" | "ANNOUNCEMENT";

type Props = {
  notifications: StoreNotification[];
  unreadCount: number;
  onDelete: (id: string) => void;
  onMarkAllAsRead: () => void;
};

const filters: { label: string; value: Filter }[] = [
  { label: "All activity", value: "ALL" },
  { label: "Orders", value: "ORDER_UPDATE" },
  { label: "New arrivals", value: "PRODUCT_ARRIVAL" },
  { label: "Updates", value: "ANNOUNCEMENT" },
];

const appearance = {
  ORDER_UPDATE: {
    label: "ORDER",
    icon: ShoppingBag,
  },
  PRODUCT_ARRIVAL: {
    label: "NEW ARRIVAL",
    icon: Package,
  },
  ANNOUNCEMENT: {
    label: "ENTOTO UPDATE",
    icon: Megaphone,
  },
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function NotificationsPage({
  notifications,
  unreadCount,
  onDelete,
  onMarkAllAsRead,
}: Props) {
  const [activeFilter, setActiveFilter] = useState<Filter>("ALL");

  const filteredNotifications = notifications.filter(
    (item) => activeFilter === "ALL" || item.type === activeFilter,
  );

  const openNotification = (item: StoreNotification) => {
    onDelete(item.id);

    if (item.href) {
      window.location.hash = item.href.replace(/^#/, "");
    }
  };

  return (
    <main className="min-h-[75vh] bg-background">
      <div className="mx-auto w-full max-w-5xl px-5 pb-24 pt-10 sm:px-8 sm:pt-16">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-2 border-b border-border pb-8 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Notifications
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Stay informed about your orders, new arrivals, and everything
              happening at ENTOTO.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="w-fit border-b border-foreground pb-1 text-xs font-medium transition-opacity hover:opacity-60"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="mt-8 flex gap-6 overflow-x-auto border-b border-border">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`-mb-px shrink-0 border-b-2 pb-4 text-xs font-medium transition-colors ${
                activeFilter === filter.value
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Notification list */}
        <section className="mt-2">
          {filteredNotifications.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center px-6 text-center">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-border">
                <Bell className="h-5 w-5 text-muted-foreground" />
              </div>

              <h2 className="text-base font-medium">
                {activeFilter === "ALL"
                  ? "You're all caught up"
                  : "Nothing here yet"}
              </h2>

              <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                {activeFilter === "ALL"
                  ? "When something new happens at ENTOTO, you'll find it here."
                  : "Notifications in this category will appear here."}
              </p>

              <a
                href="#/"
                className="mt-6 inline-flex items-center gap-2 border-b border-foreground pb-1 text-xs font-medium"
              >
                Explore ENTOTO
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            filteredNotifications.map((item) => {
              const config = appearance[item.type];
              const Icon = config.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openNotification(item)}
                  className={`group flex w-full items-start gap-4 border-b border-border px-1 py-6 text-left transition-colors hover:bg-muted/30 sm:gap-6 sm:px-3 ${
                    item.read ? "" : "bg-muted/20"
                  }`}
                >
                  <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[10px] font-semibold tracking-[0.15em] text-muted-foreground">
                        {config.label}
                      </span>

                      {!item.read && (
                        <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                      )}
                    </div>

                    <h3 className="mt-2 text-sm font-bold tracking-tight sm:text-base">
                      {item.title}
                    </h3>

                    <p className="mt-1 max-w-2xl text-sm font-medium leading-6 text-foreground">
                      {item.message}
                    </p>

                    <p className="mt-3 text-[11px] text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
