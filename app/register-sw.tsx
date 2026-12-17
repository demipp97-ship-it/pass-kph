"use client";

import { useEffect } from "react";

export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/pass-kph/sw.js", { scope: "/pass-kph/" }).catch(() => {
      // The online app remains usable when service worker registration is blocked.
    });
  }, []);

  return null;
}
