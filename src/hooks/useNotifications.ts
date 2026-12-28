
import { useCallback, useEffect, useState } from "react";
import { fetchProducts, type Product } from "../data/products";
import { getOrder, getSavedOrderIds } from "../data/orders";

export type NotificationType =
  | "PRODUCT_ARRIVAL"
  | "ORDER_UPDATE"
  | "ANNOUNCEMENT";

export type StoreNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  href?: string;
  userId: string | null;
  read: boolean;
};

const NOTIFICATIONS_KEY = "entoto_notifications_v1";
const PRODUCT_IDS_KEY = "entoto_seen_product_ids_v1";
const ORDER_STATUS_PREFIX = "entoto_order_statuses:";

const CHECK_INTERVAL = 60_000;

// Add a new announcement here whenever ENTOTO releases an update.
// Give every announcement a unique ID.
const ANNOUNCEMENTS: Omit<
  StoreNotification,
  "userId" | "read"
>[] = [
  // {
  //   id: "entoto-release-1-1-0",
  //   type: "ANNOUNCEMENT",
  //   title: "ENTOTO has been updated",
  //   message: "Discover the latest improvements to your shopping experience.",
  //   createdAt: "2026-12-28T00:00:00.000Z",
  //   href: "#/",
  // },
];

function readNotifications(): StoreNotification[] {
  try {
    const value = JSON.parse(
      localStorage.getItem(NOTIFICATIONS_KEY) ?? "[]",
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveNotifications(items: StoreNotification[]) {
  try {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(items),
    );
  } catch {
    // Keep notifications in memory if storage is unavailable.
  }
}

// function readOrderStatuses(): Record<string, string> {
//   return {};
// }

export function useNotifications(
  products: Product[],
  customerId?: string,
) {
  const [notifications, setNotifications] =
    useState<StoreNotification[]>(readNotifications);

  const addNotifications = useCallback(
    (incoming: StoreNotification[]) => {
      if (!incoming.length) return;

      setNotifications((current) => {
        const existingIds = new Set(
          current.map((item) => item.id),
        );

        const additions = incoming.filter(
          (item) => !existingIds.has(item.id),
        );

        if (!additions.length) return current;

        const updated = [...additions, ...current].slice(0, 100);
        saveNotifications(updated);

        return updated;
      });
    },
    [],
  );

  // ANNOUNCEMENTS
  useEffect(() => {
    addNotifications(
      ANNOUNCEMENTS.map((item) => ({
        ...item,
        userId: null,
        read: false,
      })),
    );
  }, [addNotifications]);

  // NEW PRODUCT ARRIVALS
  useEffect(() => {
    if (!products.length) return;

    let active = true;

    const processProducts = (items: Product[]) => {
      if (!active) return;

      const currentIds = items.map((item) => item.id);

      try {
        const stored = localStorage.getItem(PRODUCT_IDS_KEY);

        // First visit: establish a baseline without notifying
        // customers about products that already existed.
        if (stored === null) {
          localStorage.setItem(
            PRODUCT_IDS_KEY,
            JSON.stringify(currentIds),
          );
          return;
        }

        const previousIds: string[] = JSON.parse(stored);
        const previousSet = new Set(previousIds);

        const newProducts = items.filter(
          (item) => !previousSet.has(item.id),
        );

        localStorage.setItem(
          PRODUCT_IDS_KEY,
          JSON.stringify([
            ...new Set([...previousIds, ...currentIds]),
          ]),
        );

        addNotifications(
          newProducts.map((product) => ({
            id: `product-${product.id}`,
            type: "PRODUCT_ARRIVAL",
            title: "New arrival",
            message: `${product.name} is now available at ENTOTO.`,
            createdAt: new Date().toISOString(),
            href: `#/products/${product.slug}`,
            userId: null,
            read: false,
          })),
        );
      } catch {
        // Ignore storage or parsing errors.
      }
    };

    processProducts(products);

    const checkProducts = async () => {
      try {
        const latestProducts = await fetchProducts();
        processProducts(latestProducts);
      } catch {
        // Retry on the next polling interval.
      }
    };

    const interval = window.setInterval(
      checkProducts,
      CHECK_INTERVAL,
    );

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [products, addNotifications]);

  // CUSTOMER ORDER STATUS UPDATES
  useEffect(() => {
    if (!customerId) return;

    let active = true;

    const statusKey = `${ORDER_STATUS_PREFIX}${customerId}`;

    const checkOrders = async () => {
      const orderIds = getSavedOrderIds();

      if (!orderIds.length) return;

      let previousStatuses: Record<string, string> = {};

      try {
        previousStatuses = JSON.parse(
          localStorage.getItem(statusKey) ?? "{}",
        );
      } catch {
        previousStatuses = {};
      }

      const results = await Promise.allSettled(
        orderIds.map((id) => getOrder(id)),
      );

      if (!active) return;

      const updatedStatuses = { ...previousStatuses };
      const newNotifications: StoreNotification[] = [];

      results.forEach((result) => {
        if (result.status !== "fulfilled") return;

        const order = result.value;
        const currentStatus = order.status;
        const previousStatus = previousStatuses[order.id];

        updatedStatuses[order.id] = currentStatus;

        // First observation establishes the baseline.
        if (!previousStatus || previousStatus === currentStatus) {
          return;
        }

        newNotifications.push({
          id: `order-${order.id}-${Date.now()}-${currentStatus}`,
          type: "ORDER_UPDATE",
          title: "Order status updated",
          message: `Order #${order.orderNumber} is now ${currentStatus.replace(/_/g, " ").toLowerCase()}.`,
          createdAt: new Date().toISOString(),
          href: "#/orders",
          userId: customerId,
          read: false,
        });
      });

      try {
        localStorage.setItem(
          statusKey,
          JSON.stringify(updatedStatuses),
        );
      } catch {
        // Continue if storage is unavailable.
      }

      addNotifications(newNotifications);
    };

    void checkOrders();

    const interval = window.setInterval(
      checkOrders,
      CHECK_INTERVAL,
    );

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [customerId, addNotifications]);

  // MARK ONE NOTIFICATION AS READ
  const markAsRead = useCallback((id: string) => {
    setNotifications((current) => {
      const updated = current.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      );

      saveNotifications(updated);
      return updated;
    });
  }, []);

  // MARK ALL VISIBLE NOTIFICATIONS AS READ
  const markAllAsRead = useCallback(() => {
    setNotifications((current) => {
      const updated = current.map((item) =>
        !item.userId || item.userId === customerId
          ? { ...item, read: true }
          : item,
      );

      saveNotifications(updated);
      return updated;
    });
  }, [customerId]);

  const visibleNotifications = notifications.filter(
    (item) => !item.userId || item.userId === customerId,
  );

  const unreadCount = visibleNotifications.filter(
    (item) => !item.read,
  ).length;
const deleteNotification = useCallback((id: string) => {
  setNotifications((current) => {
    const updated = current.filter((item) => item.id !== id);
    saveNotifications(updated);
    return updated;
  });
}, []);
  return {
    notifications: visibleNotifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
      deleteNotification,
  };
}
