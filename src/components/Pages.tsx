import {
  ArrowRight,
  Mail,
  Minus,
  Plus,
  PlusCircle,
  Trash2,
  Truck,
  Undo2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  art,
  fmt,
  HERO_IMAGE,
  homeProducts,
  products,
  slugOf,
  type Product,
} from "../data/products";
import { cn } from "../lib/cn";
import { useToast } from "../lib/toast";
import { ProductCard, ProductImage } from "./ProductCard";
import {
  AccordionItem,
  Breadcrumbs,
  btn,
  Button,
  Carousel,
  CarouselItem,
  Skeleton,
} from "./ui";

export type CartLine = {
  id: string;
  product: Product;
  size?: string;
  qty: number;
};
export type CartApi = {
  lines: CartLine[];
  add: (p: Product, size?: string) => void;
  setQty: (id: string, q: number) => void;
  remove: (id: string) => void;
};

/* ───────── Home ───────── */
function Newsletter() {
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "");
    if (!/^\S+@\S+\.\S+$/.test(email))
      return setErr("Please enter a valid email address.");
    setErr("");
    setPending(true);
    setTimeout(() => {
      setPending(false);
      (e.target as HTMLFormElement).reset();
      toast({
        description: "Thank you for subscribing! (UI demo)",
        center: true,
      });
    }, 800);
  };
  const field =
    "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <section className="bg-muted px-4 py-12 transition-colors sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <Mail className="mx-auto h-12 w-12 text-gray-400" />
          <h2 className="mt-2 text-3xl font-semibold text-foreground sm:text-4xl">
            Subscribe to Newsletter
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Subscribe to our newsletter and be the first to get updates on new
            products and promotions.
          </p>
        </div>
        <form
          onSubmit={submit}
          className="mt-8 items-start gap-4 sm:flex"
          noValidate
        >
          <label className="mb-3 flex w-full flex-col gap-1.5 text-sm font-medium sm:mb-0">
            Name
            <input
              name="name"
              placeholder="Your name"
              disabled={pending}
              className={field}
            />
          </label>
          <label className="flex w-full flex-col gap-1.5 text-sm font-medium">
            Email Address
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              disabled={pending}
              className={cn(
                field,
                err &&
                  "border-red-300 bg-red-50 focus-visible:ring-red-300 dark:border-red-600 dark:bg-red-900/30",
              )}
            />
            {err && (
              <span className="text-xs font-normal text-red-600">{err}</span>
            )}
          </label>
          <div className="mt-3 sm:mt-8">
            <Button type="submit" disabled={pending} loading={pending}>
              Subscribe
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

export const HomePage = () => (
  <section className="grid w-full content-start">
    <div className="mb-14 flex flex-col items-center bg-muted transition-colors sm:h-[27rem] sm:flex-row">
      <div className="order-last p-8 sm:order-first sm:basis-1/2 lg:p-16">
        <h1 className="pb-8 text-3xl font-medium lg:text-5xl">
          Welcome to Zebib Leather Crafts, made to be lived in.
        </h1>
        <a href="#/search" className={btn()}>
          Explore products
          <ArrowRight className="h-4 w-5 pl-1" />
        </a>
      </div>
      <div className="relative order-first h-[22rem] w-full overflow-hidden sm:h-[27rem] sm:basis-1/2">
        <ProductImage
          src={HERO_IMAGE}
          alt="Nimara's hero banner"
          fallbackLabel="Nimara"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
    <div className="mb-12 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
      <div
        className="relative min-h-44 border-stone-200 bg-cover bg-center p-6"
        style={{ backgroundImage: `url("${art("Nimara", 40)}")` }}
      >
        <a
          href="#/search"
          aria-label="All products"
          className={btn("outline", "icon", "absolute bottom-4 right-4 p-3")}
        >
          <ArrowRight />
        </a>
      </div>
      {homeProducts.map((p) => (
        <div className="hidden sm:block" key={p.id}>
          <ProductCard product={p} />
        </div>
      ))}
      <Carousel className="sm:hidden">
        <>
          {homeProducts.map((p) => (
            <CarouselItem key={p.id} className="w-2/3 flex-none">
              <ProductCard product={p} />
            </CarouselItem>
          ))}
        </>
      </Carousel>
    </div>
    <div className="mx-auto mb-14">
      <a href="#/search" className={btn("outline")}>
        All Nimara's best products
        <ArrowRight className="h-4 w-5 pl-1" />
      </a>
    </div>
    <div className="mb-8">
      <Newsletter />
    </div>
  </section>
);
export const HomeSkeleton = () => (
  <section className="grid w-full content-start">
    <Skeleton className="mb-14 h-[22rem] w-full rounded-none sm:h-[27rem]" />
    <div className="mb-12 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
      <div className="relative min-h-44 bg-muted p-6">
        <Skeleton className="mb-2 h-6 w-1/2" />
        <Skeleton className="mb-4 h-4 w-1/3" />
        <Skeleton className="absolute bottom-4 right-4 h-10 w-10 rounded-md" />
      </div>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="hidden sm:block">
          <Skeleton className="aspect-[3/4] w-full rounded-md" />
        </div>
      ))}
      <div className="flex gap-4 overflow-hidden sm:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square w-2/3 flex-none" />
        ))}
      </div>
    </div>
    <div className="mx-auto mb-14 w-fit">
      <Skeleton className="h-10 w-36 rounded-md" />
    </div>
  </section>
);

/* ───────── Listing (category + search) ───────── */
const sorts = [
  "Relevance",
  "Price: low to high",
  "Price: high to low",
  "Name: A to Z",
];
export function ListingPage({
  category,
  q,
}: {
  category?: string;
  q?: string;
}) {
  const [sort, setSort] = useState(sorts[0]);
  const cat = category
    ? (products.find((p) => slugOf(p.category) === category)?.category ??
      category)
    : undefined;
  let list = products.filter(
    (p) =>
      (!category || slugOf(p.category) === category) &&
      (!q || p.name.toLowerCase().includes(q.toLowerCase())),
  );
  if (sort === sorts[1]) list = [...list].sort((a, b) => a.price - b.price);
  if (sort === sorts[2]) list = [...list].sort((a, b) => b.price - a.price);
  if (sort === sorts[3])
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  const title = cat
    ? cat.charAt(0).toUpperCase() + cat.slice(1)
    : q
      ? `Search results for "${q}"`
      : "All products";
  return (
    <div className="w-full">
      <Breadcrumbs page={title} />
      <section className="mx-auto my-8 grid gap-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <label className="flex items-center gap-2">
            <span className="hidden text-sm font-medium md:inline">
              Sort by:
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort by"
              className="h-10 min-w-40 rounded-md border border-input bg-background px-3 text-sm ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              {sorts.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        {list.length ? (
          <div
            key={sort + title}
            className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4 animate-in fade-in duration-300"
          >
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-2xl">No results found.</p>
            <p className="text-muted-foreground">
              Try a different search or category.
            </p>
            <a href="#/search" className={btn("outline")}>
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
    <section className="mx-auto my-6 grid">
      <div className="my-8 flex h-4 items-center justify-between">
        <Skeleton className="h-10 w-1/5" />
        <div className="flex w-48 gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square w-full" />
        ))}
      </div>
    </section>
  </div>
);

/* ───────── Product detail ───────── */
export function ProductPage({ slug, cart }: { slug: string; cart: CartApi }) {
  const p = products.find((x) => x.slug === slug);
  const { toast } = useToast();
  const [size, setSize] = useState("");
  if (!p) return <ListingPage />;
  const related = products.filter((x) => x.id !== p.id);
  const add = () => {
    cart.add(p, size || undefined);
    toast({
      description: "Product added to bag",
      action: (
        <a
          href="#/cart"
          className="inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-md border bg-transparent px-3 text-sm font-medium transition-colors hover:bg-secondary"
        >
          Go to bag
        </a>
      ),
    });
  };
  const needSize = !!p.sizes && !size;
  return (
    <div className="relative grid w-full gap-4">
      <Breadcrumbs
        crumbs={[
          { to: `/categories/${slugOf(p.category)}`, label: p.category },
        ]}
        page={p.name}
      />
      <div className="grid gap-8 md:grid-cols-2 md:gap-28">
        <div className="md:col-span-1">
          <Carousel className="md:hidden">
            <>
              {p.images.map((u, i) => (
                <CarouselItem key={u}>
                  <ProductImage
                    src={u}
                    alt={`${p.name} ${i + 1}`}
                    fallbackLabel={p.name}
                    className="h-full w-full object-cover"
                  />
                </CarouselItem>
              ))}
            </>
          </Carousel>
          <div className="hidden gap-4 md:grid">
            {p.images.map((u, i) => (
              <ProductImage
                key={u}
                src={u}
                alt={`${p.name} ${i + 1}`}
                fallbackLabel={p.name}
                className="h-auto w-full pb-2"
              />
            ))}
          </div>
        </div>
        <div className="md:col-span-1">
          <section className="sticky top-28">
            <h1 className="text-center text-3xl text-primary md:text-left">
              {p.name}
            </h1>
            <p className="py-4 text-center text-lg md:text-left">
              {fmt(p.price)}
            </p>
            {p.sizes && (
              <div className="pb-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium leading-none text-foreground">
                    Size
                  </label>
                  <div
                    role="radiogroup"
                    className="grid grid-cols-2 items-center justify-center gap-1 md:grid-cols-3"
                  >
                    {p.sizes.map((s) => (
                      <button
                        key={s}
                        role="radio"
                        aria-checked={size === s}
                        onClick={() => setSize(s)}
                        className={cn(
                          "inline-flex h-10 items-center justify-center rounded-md border border-input px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          size === s
                            ? "bg-accent text-accent-foreground"
                            : "bg-transparent",
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <Button
              className="w-full transition-[background-color]"
              onClick={add}
              disabled={needSize}
            >
              <PlusCircle className="mr-2 h-4" />
              {needSize ? "Select a size" : "Add to bag"}
            </Button>
            {p.freeShipping && (
              <div
                role="alert"
                className="relative mt-4 w-full rounded-lg border bg-background p-4 text-primary"
              >
                <Truck className="absolute left-4 top-4 size-4" />
                <div className="pl-7">
                  <h5 className="mb-1 font-medium leading-none tracking-tight">
                    Free shipping
                  </h5>
                  <div className="text-sm">Standard parcel</div>
                </div>
              </div>
            )}
            {p.freeReturn && (
              <div
                role="alert"
                className="relative mt-2 w-full rounded-lg border bg-background p-4"
              >
                <Undo2 className="absolute left-4 top-4 size-4" />
                <div className="pl-7">
                  <h5 className="font-medium leading-none tracking-tight">
                    Free 30 days returns
                  </h5>
                </div>
              </div>
            )}
            <div className="mt-4">
              <AccordionItem title="Description" defaultOpen>
                <p className="text-foreground">{p.description}</p>
              </AccordionItem>
            </div>
          </section>
        </div>
      </div>
      <div className="relative mt-10 overflow-hidden">
        <h2 className="mb-4 text-4xl text-primary">You may also like</h2>
        <Carousel>
          <>
            {related.map((r) => (
              <CarouselItem
                key={r.id}
                className="flex h-auto w-4/5 flex-none flex-col md:w-1/5"
              >
                <ProductCard product={r} />
              </CarouselItem>
            ))}
          </>
        </Carousel>
      </div>
    </div>
  );
}
export const ProductSkeleton = () => (
  <div className="relative grid w-full gap-4">
    <Skeleton className="h-8 w-1/4" />
    <div className="grid gap-8 md:grid-cols-2 md:gap-28">
      <div className="md:col-span-1">
        <Skeleton className="h-48 w-full md:h-96" />
      </div>
      <div className="grid gap-2 md:col-span-1">
        <section className="sticky top-28 flex flex-col items-start gap-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-10 w-full bg-primary" />
        </section>
      </div>
    </div>
    <Skeleton className="h-8 w-1/4" />
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="aspect-square w-1/5" />
      ))}
    </div>
  </div>
);

/* ───────── Cart (a page, max-w-[616px], like the real storefront) ───────── */
export function CartPage({ cart }: { cart: CartApi }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const subtotal = cart.lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  if (!cart.lines.length)
    return (
      <div className="mx-auto flex w-full justify-center">
        <div className="w-full max-w-[616px] flex-1 basis-full py-8">
          <div className="flex flex-col items-center justify-center gap-8 py-8">
            <p className="text-2xl">Your bag is empty</p>
            <p className="font-[400] text-stone-500 dark:text-muted-foreground">
              Check out our store and find something you like.
            </p>
            <a href="#/" className={btn()}>
              Explore our store
            </a>
          </div>
        </div>
      </div>
    );
  const checkout = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      toast({ description: "Demo checkout — connect your API here." });
    }, 800);
  };
  return (
    <div className="mx-auto flex w-full justify-center">
      <div className="w-full max-w-[616px] flex-1 basis-full py-8">
        <div className="space-y-12">
          <div className="flex w-full flex-col">
            <div className="flex justify-between">
              <h1 className="text-2xl text-primary">Your bag</h1>
            </div>
            <div className="flex flex-col gap-4 py-8">
              {cart.lines.map((l) => {
                const name = `${l.product.name}${l.size ? ` • ${l.size}` : ""}`;
                return (
                  <div
                    key={l.id}
                    className="w-full animate-in fade-in slide-in-from-bottom-1 duration-300"
                  >
                    <div className="flex w-full items-start gap-3 sm:items-center sm:gap-4 [&_*]:transition-colors">
                      <a
                        href={`#/products/${l.product.slug}`}
                        title={name}
                        className="shrink-0"
                      >
                        <ProductImage
                          src={l.product.images[0]}
                          alt={name}
                          fallbackLabel={l.product.name}
                          className="h-[56px] w-[42px] object-cover"
                        />
                      </a>
                      <div className="flex min-w-0 grow flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                        <a
                          href={`#/products/${l.product.slug}`}
                          title={name}
                          className="min-w-0 grow"
                        >
                          <p className="break-words text-sm text-foreground">
                            {name}
                          </p>
                        </a>
                        <div className="flex shrink-0 items-center gap-2">
                          <div className="flex items-center rounded-md border border-input">
                            <button
                              aria-label="Decrease"
                              className="grid h-8 w-8 place-items-center hover:bg-accent"
                              onClick={() => cart.setQty(l.id, l.qty - 1)}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span
                              className="w-6 text-center text-sm"
                              aria-live="polite"
                            >
                              {l.qty}
                            </span>
                            <button
                              aria-label="Increase"
                              className="grid h-8 w-8 place-items-center hover:bg-accent"
                              onClick={() => cart.setQty(l.id, l.qty + 1)}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="min-w-16 text-right text-sm">
                            {fmt(l.product.price * l.qty)}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${l.product.name}`}
                            className="h-8 w-8"
                            onClick={() => cart.remove(l.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <hr className="border-stone-200 dark:border-border" />
            <div className="flex flex-col gap-4 py-4">
              <div className="flex justify-between text-sm text-foreground">
                <p>Subtotal</p>
                <p>{fmt(subtotal)}</p>
              </div>
            </div>
          </div>
          <div className="w-full text-center">
            <Button size="lg" onClick={checkout} loading={busy} disabled={busy}>
              Go to checkout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
export const CartSkeleton = () => (
  <div className="mx-auto flex w-full justify-center">
    <div className="w-full max-w-[616px] flex-1 basis-full py-8">
      <div className="flex w-full flex-col">
        <Skeleton className="h-[36px] w-full max-w-96" />
        <div className="flex flex-col gap-2 py-8">
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="aspect-square h-[56px]" />
              <div className="grow">
                <Skeleton className="h-5 w-2/5" />
              </div>
              <Skeleton className="h-5 w-1/5" />
              <Skeleton className="h-8 w-8" />
            </div>
          ))}
        </div>
        <hr className="border-stone-200 dark:border-border" />
        <div className="flex flex-col gap-4 py-4">
          <div className="flex justify-between">
            <Skeleton className="h-5 w-2/12" />
            <Skeleton className="h-5 w-1/12" />
          </div>
        </div>
      </div>
    </div>
  </div>
);
