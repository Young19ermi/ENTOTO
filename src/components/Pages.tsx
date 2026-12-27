// import { ArrowRight, Minus, Plus, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { fmt, type Product } from "../data/products";
import { useToast } from "../lib/toast";
import { ProductCard, ProductImage } from "./ProductCard";
import { Breadcrumbs, Button, Skeleton } from "./ui";

import {
  ArrowRight,
  Mail,
  Minus,
  Plus,
  PlusCircle,
  Trash2,
} from "lucide-react";
export type CartLine = {
  id: string;
  product: Product;
  size?: string;
  qty: number;
};

export type CartApi = {
  lines: CartLine[];
  add: (product: Product, size?: string) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
};

/* HOME PAGE */

/* HOME PAGE */

export function HomePage({ products }: { products: Product[] }) {
  const featured = products.slice(0, 8);
  const hero = products[0];

  // Use a separate product image for the editorial showcase.
  const editorialImage = products[1]?.images?.[0] || products[0]?.images?.[0];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const { toast } = useToast();

  const handleNewsletterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    toast({
      description:
        "Newsletter signup is not connected yet. An email service is required to receive subscriptions.",
    });
  };

  return (
    <section className="w-full">
      {/* HERO */}
      <section className="mb-8 overflow-hidden bg-muted sm:mb-16">
        <div className="flex flex-col sm:min-h-[27rem] sm:flex-row">
          <div className="order-2 flex flex-col justify-center p-6 sm:order-1 sm:w-1/2 sm:p-10 lg:p-16">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground sm:text-xs">
              ENTOTO StoreFront
            </p>

            <h1 className="max-w-lg text-3xl font-medium leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Style. Character. Purpose.
            </h1>

            <p className="mb-7 mt-5 max-w-md text-sm leading-7 text-muted-foreground sm:mb-8">
              Discover thoughtfully selected pieces designed to bring character
              and style into your everyday life.
            </p>

            <a
              href="#/search"
              className="inline-flex h-11 w-fit items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Explore products
              <ArrowRight className="ml-2 h-4 w-4" />
            </a>
          </div>

          {/* <div className="relative order-1 h-[19rem] w-full overflow-hidden bg-muted sm:order-2 sm:h-auto sm:w-1/2">
            {hero?.images?.[3] ? (
              <ProductImage
                src={hero.images[3]}
                alt={hero.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-muted" />
            )}
          </div> */}
          <div className="relative order-1 h-[19rem] w-full overflow-hidden bg-muted sm:order-2 sm:h-auto sm:w-1/2">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.65),rgba(0,0,0,.1)_70%)]" />

            <img
              src="/image2.jpg"
              alt={hero?.name ?? "Featured products"}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* EDITORIAL IMAGE SHOWCASE */}
      <section className="mb-8 sm:mb-16">
        <div className="relative flex min-h-[12rem] items-end overflow-hidden bg-stone-200 p-6 sm:min-h-[16rem] sm:p-10 lg:p-12">
          <img
            src="/backgroung.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Image overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

          <div className="relative z-10 max-w-md text-white">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-white/80 sm:text-xs">
              THE ENTOTO EDIT
            </p>

            <h2 className="max-w-sm text-2xl font-medium leading-tight sm:text-3xl lg:text-4xl">
              Pieces that make a statement.
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-white/80">
              Find your style in a collection made for everyday expression.
            </p>
          </div>

          <a
            href="#/search"
            aria-label="Explore the ENTOTO collection"
            className="absolute bottom-6 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-white/70 text-white transition-colors hover:bg-white hover:text-black sm:bottom-10 sm:right-10"
          >
            <ArrowRight className="h-5 w-5" />
          </a>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mb-14 sm:mb-16">
        <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground sm:text-xs">
              DISCOVER
            </p>

            <h2 className="mt-2 text-xl font-medium tracking-tight sm:text-2xl">
              Featured products
            </h2>

            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Selected pieces from our collection.
            </p>
          </div>
        </div>

        {featured.length > 0 ? (
          <>
            {/* Desktop product grid */}
            <div className="hidden grid-cols-2 gap-5 sm:grid sm:grid-cols-3 lg:grid-cols-4 ">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Mobile horizontal carousel */}
            <div className="-mx-4 sm:hidden">
              <div className="ml-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {featured.map((product) => (
                  <div
                    key={product.id}
                    className="w-[68%] min-w-[68%] snap-start overflow-hidden rounded-swipxl p-1 [&_img]:rounded-2xl"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No products are available yet.
          </p>
        )}

        <div className="mt-8 flex justify-center">
          <a
            href="#/search"
            className="inline-flex h-11 items-center justify-center rounded-md border border-input px-6 text-sm transition-colors hover:bg-accent"
          >
            Explore all products
            <ArrowRight className="ml-2 h-4 w-4" />
          </a>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="mb-10 bg-muted px-5 py-12 sm:mb-14 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <Mail className="mx-auto h-9 w-9 text-muted-foreground sm:h-11 sm:w-11" />

            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground sm:text-xs">
              STAY CONNECTED
            </p>

            <h2 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
              A little something for your inbox.
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Subscribe to hear about new arrivals, selected collections, and
              updates from ENTOTO.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mx-auto mt-8 grid max-w-lg gap-3 sm:grid-cols-[1fr_1.3fr_auto]"
          >
            <h2 className="mt-3 text-xl font-medium tracking-tight sm:text-3xl">
              Name
            </h2>
            <input
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="h-11 min-w-0 rounded-md border border-input bg-background px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
            <h2 className="mt-3 text-xl font-medium tracking-tight sm:text-3xl">
              Email
            </h2>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              aria-label="Your email address"
              className="h-11 min-w-0 rounded-md border border-input bg-background px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />

            <Button type="submit" className="h-11 w-full sm:w-auto">
              Subscribe
            </Button>
          </form>

          <p className="mt-4 text-center text-[10px] text-muted-foreground">
            By subscribing, you agree to receive updates from ENTOTO.
          </p>
        </div>
      </section>
    </section>
  );
}

export const HomeSkeleton = () => (
  <section className="grid w-full gap-8">
    <Skeleton className="h-[22rem] w-full sm:h-[27rem]" />
    <Skeleton className="h-8 w-48" />
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="aspect-square w-full" />
      ))}
    </div>
  </section>
);

/* PRODUCT LISTING AND SEARCH */

export function ListingPage({
  products,
  q,
}: {
  products: Product[];
  q?: string;
}) {
  const [sort, setSort] = useState("Relevance");

  let list = products.filter((product) => {
    const query = q?.toLowerCase().trim();
    return (
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.sku?.toLowerCase().includes(query)
    );
  });

  if (sort === "Price: low to high") {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (sort === "Price: high to low") {
    list = [...list].sort((a, b) => b.price - a.price);
  } else if (sort === "Name: A to Z") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  }

  const title = q ? `Search results for "${q}"` : "All products";

  return (
    <div className="w-full">
      <Breadcrumbs page={title} />
      <section className="my-8 grid gap-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="h-10 min-w-40 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option>Relevance</option>
            <option>Price: low to high</option>
            <option>Price: high to low</option>
            <option>Name: A to Z</option>
          </select>
        </div>

        {list.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-2xl">No products found.</p>
            <p className="text-muted-foreground">Try another search term.</p>
            <a href="#/search" className="underline">
              View all products
            </a>
          </div>
        )}
      </section>
    </div>
  );
}

export const ListingSkeleton = () => (
  <div className="w-full">
    <Skeleton className="my-8 h-10 w-48" />
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="aspect-square w-full" />
      ))}
    </div>
  </div>
);

/* PRODUCT DETAILS */

/* PRODUCT DETAILS */

export function ProductPage({
  slug,
  products,
  cart,
}: {
  slug: string;
  products: Product[];
  cart: CartApi;
}) {
  const product = products.find(
    (item) => item.slug === slug || item.id === slug,
  );
  const { toast } = useToast();

  if (!product) {
    return (
      <div className="w-full py-16 text-center">
        <h1 className="text-2xl">Product not found</h1>
        <a href="#/search" className="mt-4 inline-block underline">
          Browse products
        </a>
      </div>
    );
  }

  const addToCart = () => {
    cart.add(product);
    toast({ description: "Product added to your bag." });
  };

  const outOfStock =
    product.trackInventory &&
    product.stockQuantity !== null &&
    product.stockQuantity <= 0;

  const lowStock =
    product.trackInventory &&
    product.stockQuantity !== null &&
    product.stockQuantity > 0 &&
    product.stockQuantity <= 5;

  return (
    <div className="grid w-full gap-8">
      <Breadcrumbs page={product.name} />

      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        {/* PRODUCT IMAGES */}
        <div className="grid content-start gap-4">
          {product.images.length > 0 ? (
            product.images.map((image, index) => (
              <ProductImage
                key={`${image}-${index}`}
                src={image}
                alt={`${product.name} ${index + 1}`}
                className="h-auto max-h-[750px] w-full bg-muted object-cover"
              />
            ))
          ) : (
            <div className="aspect-square bg-muted" />
          )}
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="md:sticky md:top-28 md:self-start">
          <div className="border-b border-border pb-6">
            <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-xl font-medium tracking-wide">
              {fmt(product.price)}
            </p>
          </div>

          {/* DESCRIPTION */}
          <div className="border-b border-border py-6">
            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {product.description || "No product description available."}
            </p>
          </div>

          {/* PRODUCT AVAILABILITY */}
          {product.trackInventory && (
            <div className="border-b border-border py-5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                  Availability
                </span>

                <div className="flex items-center gap-2">
                  {outOfStock ? (
                    <>
                      <span className="h-2 w-2 rounded-full bg-red-500" />
                      <span className="text-sm font-medium text-red-600">
                        Out of stock
                      </span>
                    </>
                  ) : lowStock ? (
                    <>
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      <span className="text-sm font-medium text-amber-600">
                        Only {product.stockQuantity} left
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      <span className="text-sm font-medium text-emerald-700">
                        {product.stockQuantity !== null
                          ? `${product.stockQuantity} available`
                          : "In stock"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* DEPOSIT INFORMATION */}
          {product.depositRequired && (
            <div className="border-b border-border py-5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                  Deposit required
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-amber-700">
                    {product.depositPercentage ?? 0}%
                  </span>
                  <span className="text-xs text-muted-foreground">upfront</span>
                </div>
              </div>

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                A deposit is required to confirm your order.
              </p>
            </div>
          )}

          {/* ADD TO BAG */}
          <div className="pt-6">
            <Button
              className="w-full"
              onClick={addToCart}
              disabled={outOfStock}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              {outOfStock ? "Out of stock" : "Add to bag"}
            </Button>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Secure your selection and continue to checkout.
            </p>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      <section className="mt-10 border-t border-border pt-10">
        <h2 className="mb-6 text-2xl font-medium tracking-tight">
          You may also like
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products
            .filter((item) => item.id !== product.id)
            .slice(0, 4)
            .map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
        </div>
      </section>
    </div>
  );
}

export const ProductSkeleton = () => (
  <div className="grid w-full gap-8 md:grid-cols-2">
    <Skeleton className="aspect-square w-full" />
    <div className="grid content-start gap-4">
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  </div>
);

/* SHOPPING CART */

export function CartPage({ cart }: { cart: CartApi }) {
  const subtotal = cart.lines.reduce(
    (sum, line) => sum + line.product.price * line.qty,
    0,
  );

  if (cart.lines.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-6 py-20 text-center">
        <h1 className="text-2xl">Your bag is empty</h1>
        <p className="text-muted-foreground">
          Discover something you like in our collection.
        </p>
        <a href="#/search" className="underline">
          Explore products
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl py-8">
      <h1 className="mb-8 text-2xl font-medium">Your shopping bag</h1>

      <div className="grid gap-6">
        {cart.lines.map((line) => (
          <div key={line.id} className="flex items-center gap-4 border-b pb-6">
            <a
              href={`#/products/${line.product.slug}`}
              className="h-24 w-20 shrink-0 bg-muted"
            >
              <ProductImage
                src={line.product.images[0]}
                alt={line.product.name}
                className="h-full w-full object-cover"
              />
            </a>

            <div className="min-w-0 flex-1">
              <a
                href={`#/products/${line.product.slug}`}
                className="font-medium hover:underline"
              >
                {line.product.name}
              </a>
              <p className="mt-1 text-sm text-muted-foreground">
                {fmt(line.product.price)}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <button
                  aria-label="Decrease quantity"
                  onClick={() => cart.setQty(line.id, line.qty - 1)}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span>{line.qty}</span>
                <button
                  aria-label="Increase quantity"
                  onClick={() => cart.setQty(line.id, line.qty + 1)}
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  aria-label="Remove product"
                  onClick={() => cart.remove(line.id)}
                  className="ml-2 text-muted-foreground"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="shrink-0 text-sm font-medium">
              {fmt(line.product.price * line.qty)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-between border-t pt-6 text-lg font-medium">
        <span>Subtotal</span>
        <span>{fmt(subtotal)}</span>
      </div>

      <Button className="mt-8 w-full">
        <a
          href="#/checkout"
          // className="mt-8 w-full flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
        >
          Proceed to checkout
        </a>
      </Button>
    </div>
  );
}

export const CartSkeleton = () => (
  <div className="mx-auto grid w-full max-w-3xl gap-6 py-8">
    <Skeleton className="h-10 w-48" />
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="flex gap-4">
        <Skeleton className="h-24 w-20" />
        <Skeleton className="h-24 flex-1" />
      </div>
    ))}
  </div>
);
