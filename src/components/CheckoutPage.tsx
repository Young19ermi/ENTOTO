import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { fmt } from "../data/products";
import {
  createOrder,
  type Order,
  type OrderType,
  type DeliveryMethod,
} from "../data/orders";
import { ProductImage } from "./ProductCard";
import { Button } from "./ui";
import type { CartApi } from "./Pages";

export function CheckoutPage({
  cart,
  onExpired,
  onClear,
}: {
  cart: CartApi;
  onExpired: () => void;
  onClear: () => void;
}) {
  const [orderType, setOrderType] = useState<OrderType>("INDIVIDUAL");
  const [delivery, setDelivery] = useState<DeliveryMethod>("PICKUP");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);

  const total = cart.lines.reduce(
    (sum, line) => sum + line.product.price * line.qty,
    0,
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !cart.lines.length) return;

    setBusy(true);
    setError("");

 try {
  const result = await createOrder({
    orderType,
    requestedDeliveryMethod: delivery,
    customerNotes: notes.trim() || undefined,
    items: cart.lines.map((line) => ({
      productId: line.product.id,
      quantity: line.qty,
    })),
  });

  setOrder(result);
  onClear();
} catch (err: unknown) {
  const message =
    err instanceof Error ? err.message : "Unable to place order.";

  if (message === "SESSION_EXPIRED") {
    onExpired();
    return;
  }

  setError(message);
} finally {
  setBusy(false);
}
  }

  if (order) {
    return (
      <section className="mx-auto w-full max-w-lg py-16 text-center">
        <CheckCircle2 className="mx-auto mb-5 h-12 w-12" />
        <h1 className="text-3xl font-medium">Order submitted</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your order has been sent for review.
        </p>
        <div className="my-6 rounded-xl border p-5">
          <p className="text-sm text-muted-foreground">Order number</p>
          <p className="mt-2 font-medium">{order.orderNumber}</p>
          <p className="mt-3 text-sm">{order.status.replace(/_/g, " ")}</p>
        </div>
        <a href="#/search" className="inline-flex rounded-md bg-primary px-6 py-3 text-sm text-primary-foreground">
          Continue shopping
        </a>
      </section>
    );
  }

  if (!cart.lines.length) {
    return (
      <div className="w-full py-16 text-center">
        <h1 className="text-2xl">Your bag is empty</h1>
        <a href="#/search" className="mt-4 inline-block underline">Browse products</a>
      </div>
    );
  }

  const field = "mt-2 w-full rounded-md border border-input bg-background px-3 text-sm";

  return (
    <section className="mx-auto w-full max-w-5xl py-8">
      <a href="#/cart" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to bag
      </a>
      <h1 className="mb-8 text-3xl font-medium">Checkout</h1>

      <div className="grid items-start gap-8 md:grid-cols-[1fr_0.85fr]">
        <form onSubmit={submit} className="grid gap-6">
          <h2 className="text-xl font-medium">Order details</h2>
          <label className="text-sm font-medium">
            Order type
            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as OrderType)}
              className={`${field} h-11`}
            >
              <option value="INDIVIDUAL">Individual</option>
              <option value="BULK">Bulk</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            Delivery method
            <select
              value={delivery}
              onChange={(e) => setDelivery(e.target.value as DeliveryMethod)}
              className={`${field} h-11`}
            >
              <option value="PICKUP">Pickup</option>
              <option value="DELIVERY">Delivery</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            Notes for the admin (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any instructions or requests..."
              rows={4}
              className={`${field} py-3`}
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={busy} className="h-11 w-full">
            {busy ? "Submitting..." : "Place order"}
          </Button>
        </form>

        <aside className="rounded-xl border p-5">
          <h2 className="mb-5 text-xl font-medium">Order summary</h2>
          {cart.lines.map((line) => (
            <div key={line.id} className="mb-4 flex items-center gap-3">
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                <ProductImage
                  src={line.product.images[0]}
                  alt={line.product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{line.product.name}</p>
                <p className="text-xs text-muted-foreground">Qty: {line.qty}</p>
              </div>
              <span className="text-sm">{fmt(line.product.price * line.qty)}</span>
            </div>
          ))}
          <div className="mt-5 flex justify-between border-t pt-4 font-medium">
            <span>Subtotal</span><span>{fmt(total)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}