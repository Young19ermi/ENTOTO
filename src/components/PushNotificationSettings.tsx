import { useEffect, useState } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { customerFetch, type LoginResponse } from "../lib/auth";

type Props = {
  session: LoginResponse | null;
};

type Status = "checking" | "enabled" | "disabled" | "unsupported";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const base64 = base64String
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob(base64 + padding);

  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

function isIosHomeScreenApp(): boolean {
  const isIos =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  return isIos && !isStandalone;
}

export function PushNotificationSettings({ session }: Props) {
  const [status, setStatus] = useState<Status>("checking");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function checkSubscription() {
      if (!session) {
        setStatus("disabled");
        return;
      }

      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setStatus("unsupported");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription =
          await registration.pushManager.getSubscription();

        if (!subscription) {
          if (!cancelled) setStatus("disabled");
          return;
        }

        // Ensure the current logged-in customer owns this device subscription.
        const response = await customerFetch("/notifications/subscribe", {
          method: "POST",
          body: JSON.stringify(subscription.toJSON()),
        });

        if (!response.ok) {
          throw new Error("Unable to register this device.");
        }

        if (!cancelled) setStatus("enabled");
      } catch {
        if (!cancelled) {
          setStatus("disabled");
          setError("Unable to check notification settings. Please try again.");
        }
      }
    }

    void checkSubscription();

    return () => {
      cancelled = true;
    };
  }, [session?.accessToken, session?.user.id]);

  async function enableNotifications() {
    setLoading(true);
    setError("");

    try {
      if (!session) {
        throw new Error("Please sign in before enabling notifications.");
      }

      if (!window.isSecureContext) {
        throw new Error("Notifications require a secure HTTPS connection.");
      }

      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        throw new Error("Push notifications are not supported by this browser.");
      }

      if (isIosHomeScreenApp()) {
        throw new Error(
          "On iPhone or iPad, add ENTOTO to your Home Screen and open it from there before enabling notifications."
        );
      }

      const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

      if (!publicKey) {
        throw new Error("The notification public key has not been configured.");
      }

      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error(
          permission === "denied"
            ? "Notifications are blocked in your browser settings."
            : "Please allow notifications to continue."
        );
      }

      const registration = await navigator.serviceWorker.ready;

      let subscription =
        await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
        });
      }

      const response = await customerFetch("/notifications/subscribe", {
        method: "POST",
        body: JSON.stringify(subscription.toJSON()),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save your subscription.");
      }

      setStatus("enabled");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while enabling notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  async function disableNotifications() {
    setLoading(true);
    setError("");

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription =
        await registration.pushManager.getSubscription();

      if (subscription) {
        const response = await customerFetch("/notifications/unsubscribe", {
          method: "DELETE",
          body: JSON.stringify({
            endpoint: subscription.endpoint,
          }),
        });

        if (!response.ok) {
          throw new Error("Unable to remove your device from notifications.");
        }

        await subscription.unsubscribe();
      }

      setStatus("disabled");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to disable notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-8 rounded-lg border bg-card p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted">
          <Bell className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">
            Push notifications
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Get updates about your orders and newly available products,
            even when ENTOTO is closed.
          </p>

          {status === "enabled" && (
            <p className="mt-3 text-sm font-medium text-green-600">
              Notifications are enabled on this device.
            </p>
          )}

          {status === "unsupported" && (
            <p className="mt-3 text-sm text-muted-foreground">
              This browser does not support push notifications.
            </p>
          )}

          {error && (
            <p className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="mt-4">
            {status === "checking" ? (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking notification settings...
              </span>
            ) : status === "enabled" ? (
              <button
                type="button"
                onClick={disableNotifications}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BellOff className="h-4 w-4" />
                )}
                Disable notifications
              </button>
            ) : status === "disabled" ? (
              <button
                type="button"
                onClick={enableNotifications}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
                Enable notifications
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}