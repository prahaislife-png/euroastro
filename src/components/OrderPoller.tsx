"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Refreshes the order page when the order moves on from the given status. */
export function OrderPoller({ orderId, token, status }: { orderId: string; token: string; status: string }) {
  // token is the ready-made query string, "t=..." for the buyer or "g=..." for a gift recipient.
  const router = useRouter();
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const res = await fetch(`/api/order/${orderId}/status?${token}`, { method: "POST" });
        const data = (await res.json()) as { status?: string };
        if (!stopped && data.status && data.status !== status) { router.refresh(); return; }
      } catch { /* try again */ }
      if (!stopped) timer = setTimeout(tick, 3000);
    };
    timer = setTimeout(tick, 2000);
    return () => { stopped = true; clearTimeout(timer); };
  }, [orderId, token, status, router]);
  return null;
}
