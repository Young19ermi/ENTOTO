import { customerFetch, getCustomerSession } from "../lib/auth";

export type OrderType = "INDIVIDUAL" | "BULK";
export type DeliveryMethod = "PICKUP" | "DELIVERY";

export type CreateOrderInput = {
  orderType: OrderType;
  items: { productId: string; quantity: number }[];
  requestedDeliveryMethod: DeliveryMethod;
  customerNotes?: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: string;
  orderType: OrderType;
  requestedDeliveryMethod: DeliveryMethod;
  submittedAt: string;
  customerNotes: string | null;
  deliveryAddressSnapshot: string | null;
  requestedDeliveryDate: string | null;
  customizationNotes: string | null;
  items: {
    id: string;
    productId: string;
    productNameSnapshot: string;
    requestedUnitPriceSnapshot: number;
    quantity: number;
  }[];
};

function historyKey(): string | null {
  const session = getCustomerSession();
  return session ? `entoto_order_ids:${session.user.id}` : null;
}

export function getSavedOrderIds(): string[] {
  const key = historyKey();
  if (!key) return [];

  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value)
      ? value.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function saveOrderId(id: string) {
  const key = historyKey();
  if (!key) return;

  try {
    const ids = getSavedOrderIds().filter((saved) => saved !== id);
    localStorage.setItem(key, JSON.stringify([id, ...ids]));
  } catch {
    // A successful order must not be reported as failed if storage is blocked.
  }
}

async function readOrder(response: Response): Promise<Order> {
  if (response.status === 401) throw new Error("SESSION_EXPIRED");

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.message;
    throw new Error(
      Array.isArray(message)
        ? message.join(", ")
        : typeof message === "string"
          ? message
          : `Order request failed (${response.status}).`,
    );
  }

  return body as Order;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const response = await customerFetch("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });

  const order = await readOrder(response);
  if (order.id) saveOrderId(order.id);
  return order;
}

export async function getOrder(id: string): Promise<Order> {
  const response = await customerFetch(`/orders/${encodeURIComponent(id)}`);
  return readOrder(response);
}