"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/app/lib/supabase/client";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

function hasAuthCookie() {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((row) => row.startsWith("alkh_auth=1"));
}

export default function SiteChrome() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(() => hasAuthCookie());
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;

    async function syncAuth() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;

      const signedIn = Boolean(data?.session?.user) || hasAuthCookie();
      setIsLoggedIn(signedIn);
      setChecked(true);
    }

    syncAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const signedIn = Boolean(session?.user) || hasAuthCookie();
      setIsLoggedIn(signedIn);
      setChecked(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  if (!checked && isLoggedIn) {
    return null;
  }

  if (isLoggedIn || pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <>
      <Navbar />
      <Footer />
    </>
  );
}