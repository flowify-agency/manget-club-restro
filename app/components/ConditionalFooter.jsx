"use client";

import { usePathname } from "next/navigation";
import Footer from "./Footer";

export default function ConditionalFooter() {
  const pathname = usePathname();

  // Hide the footer on all order-related and admin pages
  const shouldHide = pathname.startsWith("/Order/") || pathname.startsWith("/admin");

  if (shouldHide) return null;

  return <Footer />;
}
