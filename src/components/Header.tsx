import { Menu, Moon, Search, ShoppingBag, Sun, User } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { customerFetch } from "../lib/auth";
import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { fmt, type Product } from "../data/products";
import { cn } from "../lib/cn";
import { useTheme } from "../lib/theme";
import { btn, Button, Sheet, Spinner } from "./ui";
import { Logo } from "./Logo";
import { ClipboardList, LogOut } from "lucide-react";
import type { LoginResponse } from "../lib/auth";
import { NotificationBell } from "./NotificationBell";
import type { StoreNotification } from "../hooks/useNotifications";
/* THEME TOGGLE */

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative"
    >
      <Sun
        className={cn(
          "h-[1.2rem] w-[1.2rem] transition-all",
          dark ? "-rotate-90 scale-0" : "rotate-0 scale-100",
        )}
      />

      <Moon
        className={cn(
          "absolute h-[1.2rem] w-[1.2rem] transition-all",
          dark ? "rotate-0 scale-100" : "rotate-90 scale-0",
        )}
      />
    </Button>
  );
};

/* PRODUCT SEARCH */

export function SearchForm({
  products,
  onDone,
}: {
  products: Product[];
  onDone?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [options, setOptions] = useState<Product[]>([]);

  const root = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setOptions([]);
      setLoading(false);
      setShow(false);
      return;
    }

    setLoading(true);

    const timeout = setTimeout(() => {
      const search = query.toLowerCase().trim();

      const matches = products
        .filter((product) =>
          [product.name, product.description, product.sku ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(search),
        )
        .slice(0, 5);

      setOptions(matches);
      setLoading(false);
      setShow(true);
    }, 250);

    return () => clearTimeout(timeout);
  }, [query, products]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setShow(false);
      }
    };

    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

  const go = (path: string) => {
    setShow(false);
    setQuery("");
    setHighlighted(-1);
    onDone?.();
    location.hash = path;
  };

  const submit = () => {
    go(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const open = show && !loading && query.trim().length >= 2;

  return (
    <form
      ref={root}
      role="search"
      aria-label="Search products"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="relative z-50"
    >
      <div className="flex h-10 w-full items-center rounded-md border border-input bg-background pl-3 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring">
        <input
          value={query}
          placeholder="Search products..."
          className="h-full w-full bg-transparent placeholder:text-muted-foreground focus:outline-none"
          onChange={(event) => {
            setQuery(event.target.value);
            setHighlighted(-1);
          }}
          onFocus={() => {
            if (options.length > 0) {
              setShow(true);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();

              setHighlighted((current) =>
                Math.min(current + 1, options.length - 1),
              );
            }

            if (event.key === "ArrowUp") {
              event.preventDefault();

              setHighlighted((current) => Math.max(current - 1, -1));
            }

            if (event.key === "Escape") {
              setShow(false);
            }
          }}
        />

        <button
          type="submit"
          aria-label="Search"
          className={btn("outline", "icon", "mr-1 h-8 w-8 shrink-0")}
        >
          {loading ? <Spinner size={16} /> : <Search aria-hidden height={16} />}
        </button>
      </div>

      {(open || (loading && query.trim().length >= 2)) && (
        <div className="absolute inset-x-0 top-full mt-1 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md">
          {loading && (
            <p className="px-3 py-3 text-sm text-muted-foreground">
              Searching products...
            </p>
          )}

          {open && options.length === 0 && (
            <p className="px-3 py-3 text-sm text-muted-foreground">
              No matching products found.
            </p>
          )}

          {open &&
            options.map((product, index) => (
              <a
                key={product.id}
                href={`#/products/${product.slug}`}
                onClick={(event) => {
                  event.preventDefault();
                  go(`/products/${product.slug}`);
                }}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-accent",
                  index === highlighted && "bg-accent",
                )}
              >
                <span>{product.name}</span>

                <span className="shrink-0 text-muted-foreground">
                  {fmt(product.price)}
                </span>
              </a>
            ))}

          {open && (
            <a
              href={`#/search?q=${encodeURIComponent(query)}`}
              onClick={(event) => {
                event.preventDefault();
                submit();
              }}
              className="block border-t px-4 py-3 text-sm hover:bg-accent"
            >
              View all search results
            </a>
          )}
        </div>
      )}
    </form>
  );
}

/* MAIN HEADER */

/* MAIN HEADER */

export function Header({
  count,
  products,
  customerSession,
  onLogout,
  unreadCount,
}: {
  count: number;
  products: Product[];
  customerSession: LoginResponse | null;
  onLogout: () => void;
  unreadCount: number;
}) {
  const [menu, setMenu] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setMenu(false);
      setMobileSearch(false);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const bag = (
    <a
      href="#/cart"
      aria-label={`${count} items in cart`}
      className={btn("ghost", "icon", "relative")}
    >
      <ShoppingBag className="h-4 w-4" />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </a>
  );
  const handleNotificationsClick = async (
    event: ReactMouseEvent<HTMLAnchorElement>,
  ) => {
    event.preventDefault();

    try {
      if (customerSession && "Notification" in window) {
        let permission = Notification.permission;

        if (permission === "default") {
          permission = await Notification.requestPermission();
        }

        if (
          permission === "granted" &&
          "serviceWorker" in navigator &&
          "PushManager" in window
        ) {
          const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

          if (!publicKey) {
            throw new Error("VAPID public key is missing.");
          }

          const registration = await navigator.serviceWorker.ready;

          let subscription = await registration.pushManager.getSubscription();

          if (!subscription) {
            subscription = await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(
                publicKey,
              ) as BufferSource,
            });
          }

          const response = await customerFetch("/notifications/subscribe", {
            method: "POST",
            body: JSON.stringify(subscription.toJSON()),
          });

          if (!response.ok) {
            throw new Error("Unable to save push subscription.");
          }
        }
      }
    } catch (error) {
      console.error("Push notification setup failed:", error);
    }

    window.location.hash = "/notifications";
  };
  return (
    <div className="sticky top-0 z-50 border-b bg-background">
      <header>
        <div className="container">
          <div className="grid min-h-[76px] grid-cols-[1fr_auto_1fr] items-center gap-3 md:grid-cols-[1fr_minmax(260px,420px)_1fr]">
            {/* LEFT: Mobile menu / Desktop logo */}
            <div className="flex items-center justify-start">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open menu"
                onClick={() => setMenu(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="hidden md:block">
                <Logo />
              </div>
            </div>

            {/* CENTER: Mobile logo / Desktop search */}
            <div className="flex items-center justify-center">
              <div className="md:hidden">
                <Logo />
              </div>

              <div className="hidden w-full md:block">
                <SearchForm products={products} />
              </div>
            </div>

            {/* RIGHT: Header actions */}
            <div className="flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open search"
                onClick={() => setMobileSearch(true)}
              >
                <Search className="h-4 w-4" />
              </Button>

              <div className="hidden md:block">
                <ThemeToggle />
              </div>

              {customerSession ? (
                <>
                  <a
                    href="#/orders"
                    className={btn("ghost", "default", "hidden md:inline-flex")}
                  >
                    Order history
                  </a>
                  <button
                    type="button"
                    onClick={onLogout}
                    className={btn("ghost", "icon", "hidden md:inline-flex")}
                    aria-label="Log out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <a
                  href="#/sign-in"
                  className={btn(
                    "ghost",
                    "default",
                    "hidden items-center gap-1.5 md:inline-flex",
                  )}
                >
                  <User className="h-4 w-4" /> Sign in
                </a>
              )}
              <a
                href="#/notifications"
                onClick={handleNotificationsClick}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center"
              >
                <Bell className="h-4 w-4" />

                {unreadCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] text-background">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </a>

              {bag}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION */}
      <Sheet open={menu} onClose={() => setMenu(false)} side="left">
        <div className="flex h-full flex-col gap-6 p-5">
          <div className="flex items-center justify-between border-b pb-5">
            <Logo />
          </div>

          <nav className="flex flex-col gap-2">
            <a
              href="#/"
              onClick={() => setMenu(false)}
              className="rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"
            >
              Home
            </a>

            <a
              href="#/search"
              onClick={() => setMenu(false)}
              className="rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"
            >
              All products
            </a>
            <a
              href="#/notifications"
              onClick={() => setMenu(false)}
              className="flex items-center justify-between rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"
            >
              <span>Notifications</span>

              {unreadCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] text-background">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </a>
            <a
              href="#/orders"
              onClick={() => setMenu(false)}
              className="rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"
            >
              Order history
            </a>
          </nav>

          <div className="mt-auto flex flex-col gap-4 border-t pt-5">
            {customerSession ? (
              <button
                type="button"
                onClick={() => {
                  setMenu(false);
                  onLogout();
                }}
                className="flex h-11 items-center gap-3 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            ) : (
              <a
                href="#/sign-in"
                onClick={() => setMenu(false)}
                className="flex h-11 items-center gap-3 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                <User className="h-4 w-4" /> Sign in
              </a>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Appearance</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </Sheet>

      {/* MOBILE SEARCH */}
      <Sheet
        open={mobileSearch}
        onClose={() => setMobileSearch(false)}
        side="top"
      >
        <div className="p-4">
          <SearchForm
            products={products}
            onDone={() => setMobileSearch(false)}
          />
        </div>
      </Sheet>
    </div>
  );
}
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const base64 = base64String.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob(base64 + padding);

  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}
