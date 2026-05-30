"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function PageVisitLogger() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastLoggedPath = useRef("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Construct path with query params for exact tracing
    const queryStr = searchParams.toString();
    const currentPath = pathname + (queryStr ? `?${queryStr}` : "");

    // Avoid double logging on same render cycles
    if (lastLoggedPath.current === currentPath) return;
    lastLoggedPath.current = currentPath;

    // Detect referral param
    const sourceParam = searchParams.get("where") || searchParams.get("w");
    if (sourceParam === "homepagectr") {
      sessionStorage.setItem("booking_referred_by", "homepagectr");
    }

    // Determine Table ID if viewing menu
    let tableId = null;
    if (pathname.startsWith("/Order/in/m/")) {
      const parts = pathname.split("/");
      tableId = parts[parts.indexOf("m") + 1] || null;
    }

    // Call analytics endpoint
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "page-visit",
        page: pathname,
        source: sourceParam || "direct",
        tableId
      })
    }).catch((err) => console.error("Failed to log page visit:", err));
  }, [pathname, searchParams]);

  return null;
}
