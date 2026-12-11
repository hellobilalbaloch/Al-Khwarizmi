"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";

const HIDDEN_CHROME_PREFIXES = ["/dashboard", "/login", "/signup"];

function LayoutChromeContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";

  const shouldHideChrome = HIDDEN_CHROME_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (shouldHideChrome) {
    return null;
  }

  return <>{children}</>;
}

export default function LayoutChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <LayoutChromeContent>{children}</LayoutChromeContent>
    </Suspense>
  );
}