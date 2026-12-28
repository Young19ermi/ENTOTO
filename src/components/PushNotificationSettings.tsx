
import { useEffect, useState } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { customerFetch, type LoginResponse } from "../lib/auth";

type Props = {
  session: LoginResponse | null;
};

type Status = "checking" | "enabled" | "disabled" | "unsupported";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const base64 = base64String.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob(base64 + padding);

  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export function PushNotificationSettings({ session }: Props) {
  const [status, setStatus] = useState<Status>("disabled");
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

      // Never hide the Enable button while checking.
      setStatus("disabled");

      try {
        const registration =
          await navigator.serviceWorker.getRegistration("/");

        if (!registration) return;

        const subscription =
          await registration.pushManager.getSubscription();

        if (cancelled) return;

        if (subscription && Notification.permission === "granted") {
          setStatus("enabled");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to check notification settings."
          );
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
        throw new Error("Please sign in first.");
      }

      if (!window.isSecureContext) {
        throw new Error("Notifications require HTTPS.");
      }

      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        throw new Error("Your browser does not support push notifications.");
      }

      const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

      if (!publicKey) {
        throw new Error("VITE_VAPID_PUBLIC_KEY is missing.");
      }

      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error("Please allow notifications in your browser.");
      }

      const registration =
        await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

      if (!registration.active) {
        await new Promise<void>((resolve, reject) => {
          const worker =
            registration.installing || registration.waiting;

          if (!worker) {
            reject(new Error("Service worker is not available."));
            return;
          }

          worker.addEventListener("statechange", () => {
            if (worker.state === "activated") resolve();
            if (worker.state === "redundant") {
              reject(new Error("Service worker installation failed."));
            }
          });
        });
      }

      let subscription =
        await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey:
            urlBase64ToUint8Array(publicKey) as BufferSource,
        });
      }

      const response = await customerFetch("/notifications/subscribe", {
        method: "POST",
        body: JSON.stringify(subscription.toJSON()),
      });

      if (!response.ok) {
        throw new Error(
          `Subscription API failed (${response.status}): ${await response.text()}`
        );
      }

      setStatus("enabled");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to enable notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  async function disableNotifications() {
    setLoading(true);
    setError("");

    try {
      const registration =
        await navigator.serviceWorker.getRegistration("/");

      const subscription =
        await registration?.pushManager.getSubscription();

      if (subscription) {
        const response = await customerFetch("/notifications/unsubscribe", {
          method: "DELETE",
          body: JSON.stringify({
            endpoint: subscription.endpoint,
          }),
        });

        if (!response.ok) {
          throw new Error(`Unsubscribe failed (${response.status}).`);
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
          <h2 className="text-base font-semibold">Push notifications</h2>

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
            <p className="mt-3 break-words text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="mt-4">
            {status === "enabled" ? (
              <button
                type="button"
                onClick={disableNotifications}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellOff className="h-4 w-4" />}
                Disable notifications
              </button>
            ) : status !== "unsupported" ? (
              <button
                type="button"
                onClick={enableNotifications}
                disabled={loading || !session}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
                Enable notifications
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
