import { customerFetch } from "../lib/auth";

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
};

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const response = await customerFetch("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (response.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.message;
    throw new Error(
      Array.isArray(message)
        ? message.join(", ")
        : typeof message === "string"
          ? message
          : `Order failed (${response.status}).`,
    );
  }

  return body as Order;
}