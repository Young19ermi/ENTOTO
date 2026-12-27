import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { fmt } from "../data/products";
import { getOrder, getSavedOrderIds, type Order } from "../data/orders";

function label(value: string) {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

function badgeClass(status: string) {
  if (["PENDING_REVIEW", "PENDING"].includes(status)) {
    return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
  }
  if (["PROCESSING", "CONFIRMED"].includes(status)) {
    return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300";
  }
  if (["COMPLETED", "DELIVERED"].includes(status)) {
    return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300";
  }
  if (["CANCELLED", "CANCELED", "REJECTED"].includes(status)) {
    return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
  }
  return "bg-muted text-muted-foreground";
}

function OrderCard({ order }: { order: Order }) {
  const total = order.items.reduce(
    (sum, item) => sum + item.requestedUnitPriceSnapshot * item.quantity,
    0,
  );

  return (
    <details className="group rounded-xl border">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-5 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{order.orderNumber}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {new Date(order.submittedAt).toLocaleDateString()}
            {" · "}{label(order.requestedDeliveryMethod)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClass(order.status)}`}>
          {label(order.status)}
        </span>
        <span className="text-sm font-medium">{fmt(total)}</span>
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>

      <div className="space-y-4 border-t p-5 text-sm">
        <p className="text-muted-foreground">
          Order type: {label(order.orderType)}
        </p>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between gap-4">
            <div>
              <p className="font-medium">{item.productNameSnapshot}</p>
              <p className="text-muted-foreground">
                {item.quantity} × {fmt(item.requestedUnitPriceSnapshot)}
              </p>
            </div>
            <span>{fmt(item.requestedUnitPriceSnapshot * item.quantity)}</span>
          </div>
        ))}
        {order.deliveryAddressSnapshot && (
          <p>Address: {order.deliveryAddressSnapshot}</p>
        )}
        {order.requestedDeliveryDate && (
          <p>Requested date: {new Date(order.requestedDeliveryDate).toLocaleDateString()}</p>
        )}
        {order.customerNotes && <p>Notes: {order.customerNotes}</p>}
        {order.customizationNotes && <p>Customization: {order.customizationNotes}</p>}
        <div className="flex justify-between border-t pt-4 font-medium">
          <span>Total</span><span>{fmt(total)}</span>
        </div>
      </div>
    </details>
  );
}

export default function OrdersPage({ onExpired }: { onExpired: () => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const results = await Promise.all(getSavedOrderIds().map(getOrder));
        if (!cancelled) setOrders(results);
      } catch (err: unknown) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Unable to load orders.";
        if (message === "SESSION_EXPIRED") onExpired();
        else setError(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [retry, onExpired]);

  return (
    <section className="mx-auto w-full max-w-3xl py-8">
      <a href="#/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </a>
      <h1 className="mb-6 text-3xl font-medium">Order history</h1>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading orders...</p>
      ) : error ? (
        <div>
          <p role="alert" className="text-sm text-red-600">{error}</p>
          <button className="mt-3 underline" onClick={() => setRetry((n) => n + 1)}>
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <p className="text-sm text-muted-foreground">No saved orders yet.</p>
      ) : (
        <div className="grid gap-3">
          {orders.map((order) => <OrderCard key={order.id} order={order} />)}
        </div>
      )}
    </section>
  );
}