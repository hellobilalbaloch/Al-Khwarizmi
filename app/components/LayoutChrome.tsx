"use client";

import React from "react";
import { usePathname } from "next/navigation";

const HIDDEN_CHROME_PREFIXES = ["/dashboard", "/login", "/signup"];

export default function LayoutChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const shouldHideChrome = HIDDEN_CHROME_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (shouldHideChrome) {
    return null;
  }

  return <>{children}</>;
}