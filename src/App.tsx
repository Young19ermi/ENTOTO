import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckoutPage } from "./components/CheckoutPage";
import { CookieBanner } from "./components/CookieBanner";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import AuthPage from "./pages/AuthPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { useNotifications } from "./hooks/useNotifications";
import { NotificationsPage } from "./pages/NotificationsPage";
import { getCustomerSession, logoutCustomer } from "./lib/auth";
import {
  CartPage,
  CartSkeleton,
  HomePage,
  HomeSkeleton,
  ListingPage,
  ListingSkeleton,
  ProductPage,
  ProductSkeleton,
  type CartApi,
  type CartLine,
} from "./components/Pages";
import { Toaster } from "./lib/toast";
import { fetchProducts, type Product } from "./data/products";
import OrdersPage from "./pages/OrdersPage";

type Route = {
  key: string;
  seg: string[];
  q: string;
};

const parse = (): Route => {
  const hash = window.location.hash.slice(1) || "/";
  const [path, queryString = ""] = hash.split("?");
  const params = new URLSearchParams(queryString);

  return {
    key: `${path}?${queryString}`,
    seg: path.split("/").filter(Boolean),
    q: params.get("q") || "",
  };
};

const LOAD_MS = 300;

export default function App() {
  const [route, setRoute] = useState<Route>(parse);
  const [routeLoading, setRouteLoading] = useState(false);
  const [customerSession, setCustomerSession] = useState(() =>
    getCustomerSession(),
  );

  /* PRODUCTS */

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications(products, customerSession?.user.id);

  /* CART */

  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("entoto_cart") ?? "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem("entoto_cart", JSON.stringify(lines));
    } catch {
      // Keep the bag in memory if storage is unavailable.
    }
  }, [lines]);

  const addToCart = useCallback((product: Product, size?: string) => {
    setLines((previous) => {
      const id = `${product.id}:${size ?? ""}`;
      const existing = previous.find((line) => line.id === id);

      if (existing) {
        return previous.map((line) =>
          line.id === id ? { ...line, qty: line.qty + 1 } : line,
        );
      }

      return [...previous, { id, product, size, qty: 1 }];
    });
  }, []);

  const setCartQuantity = useCallback((id: string, quantity: number) => {
    setLines((previous) =>
      previous
        .map((line) => (line.id === id ? { ...line, qty: quantity } : line))
        .filter((line) => line.qty > 0),
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setLines((previous) => previous.filter((line) => line.id !== id));
  }, []);

  const cart = useMemo<CartApi>(
    () => ({
      lines,
      add: addToCart,
      setQty: setCartQuantity,
      remove: removeFromCart,
    }),
    [lines, addToCart, setCartQuantity, removeFromCart],
  );

  const cartCount = lines.reduce((total, line) => total + line.qty, 0);

  /* COOKIE CONSENT */

  const [consent, setConsent] = useState<string | null>(() => {
    try {
      return localStorage.getItem("consent");
    } catch {
      return null;
    }
  });

  const [cookieOpen, setCookieOpen] = useState(false);

  const chooseCookieConsent = (value: "accepted" | "rejected") => {
    try {
      localStorage.setItem("consent", value);
    } catch {
      // Continue if storage is unavailable.
    }

    setConsent(value);
    setCookieOpen(false);
  };

  /* FETCH PRODUCTS */

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      setProductsLoading(true);
      setProductsError(null);

      try {
        const result = await fetchProducts();
        if (!cancelled) setProducts(result);
      } catch (error: unknown) {
        if (!cancelled) {
          setProductsError(
            error instanceof Error ? error.message : "Unable to load products.",
          );
        }
      } finally {
        if (!cancelled) setProductsLoading(false);
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  /* ROUTE AND SESSION CHANGES */

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const handleRouteChange = () => {
      setCustomerSession(getCustomerSession());
      setRoute(parse());
      setRouteLoading(true);

      window.scrollTo({ top: 0, behavior: "smooth" });

      clearTimeout(timeout);
      timeout = setTimeout(() => setRouteLoading(false), LOAD_MS);
    };

    window.addEventListener("hashchange", handleRouteChange);

    return () => {
      window.removeEventListener("hashchange", handleRouteChange);
      clearTimeout(timeout);
    };
  }, []);

  /* CURRENT PAGE */

const [first, second] = route.seg;

const isKnownRoute = (() => {
  const segments = route.seg;

  // Homepage
  if (segments.length === 0) return true;

  // Routes that accept exactly one segment
  if (
    segments.length === 1 &&
    [
      "search",
      "cart",
      "sign-in",
      "create-account",
      "checkout",
      "notifications",
      "orders",
    ].includes(segments[0])
  ) {
    return true;
  }

  // Product detail route
  if (segments.length === 2 && segments[0] === "products") {
    return true;
  }

  return false;
})();

const productSlugNotFound =
  first === "products" &&
  route.seg.length === 2 &&
  !productsLoading &&
  !productsError &&
  !products.some(
    (product) => product.slug === second || product.id === second
  );

const showNotFound = !isKnownRoute || productSlugNotFound;
  const handleOrdersExpired = useCallback(() => {
    logoutCustomer();
    setCustomerSession(null);
    window.location.hash = "/sign-in?next=orders";
  }, []);

  const page = (() => {
    if (!first) {
      return {
        skeleton: <HomeSkeleton />,
        element: <HomePage products={products} />,
      };
    }

    if (first === "search") {
      return {
        skeleton: <ListingSkeleton />,
        element: <ListingPage products={products} q={route.q} />,
      };
    }

    if (first === "products" && second) {
      return {
        skeleton: <ProductSkeleton />,
        element: <ProductPage slug={second} products={products} cart={cart} />,
      };
    }

    if (first === "cart") {
      return {
        skeleton: <CartSkeleton />,
        element: <CartPage cart={cart} />,
      };
    }

    if (first === "sign-in" || first === "create-account") {
      return {
        skeleton: <HomeSkeleton />,
        element: (
          <AuthPage
            key={first}
            mode={first === "sign-in" ? "login" : "register"}
          />
        ),
      };
    }

    if (first === "checkout") {
      if (!customerSession) {
        return {
          skeleton: <CartSkeleton />,
          element: (
            <div className="mx-auto w-full max-w-md py-16 text-center">
              <h1 className="text-2xl font-medium">Sign in to checkout</h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Log in or create an account to submit your order.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href="#/sign-in?next=checkout"
                  className="rounded-md bg-primary px-6 py-3 text-sm text-primary-foreground"
                >
                  Log in
                </a>

                <a
                  href="#/create-account?next=checkout"
                  className="rounded-md border px-6 py-3 text-sm"
                >
                  Create account
                </a>
              </div>
            </div>
          ),
        };
      }

      return {
        skeleton: <CartSkeleton />,
        element: (
          <CheckoutPage
            cart={cart}
            onClear={() => setLines([])}
            onExpired={() => {
              logoutCustomer();
              setCustomerSession(null);
              window.location.hash = "/sign-in?next=checkout";
            }}
          />
        ),
      };
    }

    if (first === "notifications") {
      return {
        skeleton: <HomeSkeleton />,
        element: (
          <NotificationsPage
            notifications={notifications}
            unreadCount={unreadCount}
            onDelete={deleteNotification}
            onMarkAllAsRead={markAllAsRead}
          />
        ),
      };
    }

    if (first === "orders") {
      return {
        skeleton: <CartSkeleton />,
        element: customerSession ? (
          <OrdersPage onExpired={handleOrdersExpired} />
        ) : (
          <div className="mx-auto w-full max-w-md py-16 text-center">
            <h1 className="text-2xl font-medium">Sign in to see your orders</h1>

            <a
              href="#/sign-in?next=orders"
              className="mt-5 inline-block rounded-md bg-primary px-6 py-3 text-sm text-primary-foreground"
            >
              Sign in
            </a>
          </div>
        ),
      };
    }

    return {
      skeleton: <ListingSkeleton />,
      element: <ListingPage products={products} />,
    };
  })();

  return (
    <Toaster>
      <div className="flex min-h-screen flex-col bg-background">
        <Header
          count={cartCount}
          products={products}
          customerSession={customerSession}
          onLogout={() => {
            logoutCustomer();
            setCustomerSession(null);
            window.location.hash = "/";
          }}
          unreadCount={unreadCount}
        />

        <main className="container flex w-full flex-1 items-start">
          {showNotFound ? (
            <NotFoundPage />
          ) : productsLoading ? (
            <div className="w-full" aria-busy="true">
              {page.skeleton}
            </div>
          ) : productsError ? (
            <div className="flex min-h-[60vh] w-full flex-col items-center justify-center py-24 text-center">
              <h1 className="text-2xl font-medium">Unable to load products</h1>
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                {productsError}
              </p>

              <button
                type="button"
                onClick={() => setRetry((value) => value + 1)}
                className="mt-6 rounded-md bg-primary px-6 py-3 text-sm text-primary-foreground transition-opacity hover:opacity-90"
              >
                Try again
              </button>
            </div>
          ) : routeLoading ? (
            <div className="w-full" aria-busy="true">
              {page.skeleton}
            </div>
          ) : (
            <div
              key={route.key}
              className="flex w-full animate-in fade-in duration-300"
            >
              {page.element}
            </div>
          )}
        </main>

        <Footer onCookies={() => setCookieOpen(true)} />

        {(!consent || cookieOpen) && (
          <CookieBanner onChoose={chooseCookieConsent} />
        )}
      </div>
    </Toaster>
  );
}
