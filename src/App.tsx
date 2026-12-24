
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { CookieBanner } from "./components/CookieBanner";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";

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

import {
  fetchProducts,
  type Product,
} from "./data/products";

/* HASH ROUTER */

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
    key: `${path}?${params.get("q") || ""}`,
    seg: path.split("/").filter(Boolean),
    q: params.get("q") || "",
  };
};

const LOAD_MS = 300;

/* APPLICATION */

export default function App() {
  const [route, setRoute] = useState<Route>(parse);
  const [routeLoading, setRouteLoading] = useState(false);

  /* BACKEND PRODUCTS */

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  /* CART */

  const [lines, setLines] = useState<CartLine[]>([]);

  const addToCart = useCallback(
    (product: Product, size?: string) => {
      setLines((previous) => {
        const id = `${product.id}:${size ?? ""}`;

        const existing = previous.find(
          (line) => line.id === id,
        );

        if (existing) {
          return previous.map((line) =>
            line.id === id
              ? { ...line, qty: line.qty + 1 }
              : line,
          );
        }

        return [
          ...previous,
          {
            id,
            product,
            size,
            qty: 1,
          },
        ];
      });
    },
    [],
  );

  const setCartQuantity = useCallback(
    (id: string, quantity: number) => {
      setLines((previous) =>
        previous
          .map((line) =>
            line.id === id
              ? { ...line, qty: quantity }
              : line,
          )
          .filter((line) => line.qty > 0),
      );
    },
    [],
  );

  const removeFromCart = useCallback((id: string) => {
    setLines((previous) =>
      previous.filter((line) => line.id !== id),
    );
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

  const cartCount = lines.reduce(
    (total, line) => total + line.qty,
    0,
  );

  /* COOKIE CONSENT */

  const [consent, setConsent] = useState<string | null>(() => {
    try {
      return localStorage.getItem("consent");
    } catch {
      return null;
    }
  });

  const [cookieOpen, setCookieOpen] = useState(false);

  const chooseCookieConsent = (
    value: "accepted" | "rejected",
  ) => {
    try {
      localStorage.setItem("consent", value);
    } catch {
      // Continue if local storage is unavailable.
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

        if (!cancelled) {
          setProducts(result);
        }
      } catch (error: unknown) {
        if (!cancelled) {
          setProductsError(
            error instanceof Error
              ? error.message
              : "Unable to load products.",
          );
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  /* ROUTE CHANGES */

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const handleRouteChange = () => {
      setRoute(parse());
      setRouteLoading(true);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      clearTimeout(timeout);

      timeout = setTimeout(() => {
        setRouteLoading(false);
      }, LOAD_MS);
    };

    window.addEventListener("hashchange", handleRouteChange);

    return () => {
      window.removeEventListener("hashchange", handleRouteChange);
      clearTimeout(timeout);
    };
  }, []);

  /* CURRENT PAGE */

  const [first, second] = route.seg;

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
        element: (
          <ListingPage
            products={products}
            q={route.q}
          />
        ),
      };
    }

    if (first === "products" && second) {
      return {
        skeleton: <ProductSkeleton />,
        element: (
          <ProductPage
            slug={second}
            products={products}
            cart={cart}
          />
        ),
      };
    }

    if (first === "cart") {
      return {
        skeleton: <CartSkeleton />,
        element: <CartPage cart={cart} />,
      };
    }

    return {
      skeleton: <ListingSkeleton />,
      element: <ListingPage products={products} />,
    };
  })();

  /* RENDER */

  return (
    <Toaster>
      <div className="flex min-h-screen flex-col bg-background">
        <Header
          count={cartCount}
          products={products}
        />

        <main className="container flex w-full flex-1 items-start">
          {productsLoading ? (
            <div className="w-full" aria-busy="true">
              {page.skeleton}
            </div>
          ) : productsError ? (
            <div className="flex min-h-[60vh] w-full flex-col items-center justify-center py-24 text-center">
              <h1 className="text-2xl font-medium">
                Unable to load products
              </h1>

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
