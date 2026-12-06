"use client";

import React, { useEffect, useState } from "react";
import { LogOut, User } from "lucide-react";
import { supabase } from "@/app/lib/supabase/client";

export default function DashboardPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;

      if (error || !data?.user) {
        document.cookie = "alkh_auth=; path=/; max-age=0; SameSite=Lax";
        window.location.assign("/login?next=/dashboard");
        return;
      }

      setEmail(data.user.email ?? "Student");
      setLoading(false);
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    document.cookie = "alkh_auth=; path=/; max-age=0; SameSite=Lax";
    window.location.assign("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F8F7] text-[#475569]">
        Loading...
      </div>
    );
  }

  const initial = email ? email.charAt(0).toUpperCase() : "S";

  return (
    <div className="min-h-screen bg-[#F8F8F7] text-[#0B2239]">
      {/* Minimal Top Bar */}
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <span className="text-[16px] font-bold tracking-tight">
            Al-Khwarizmi<span className="text-[#2060E8]">.</span>
          </span>

          <div className="relative flex items-center gap-3">
            {/* Small Round Account Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Account"
              title={email}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F1F5F9] text-[13px] font-semibold text-[#0B2239] transition-colors hover:bg-[#E2E8F0]"
            >
              {initial || <User className="h-4 w-4" />}
            </button>

            {/* Direct Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0B2239]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>

            {/* Optional Small Account Info Popover */}
            {menuOpen && (
              <div className="absolute right-0 top-10 z-20 w-56 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  Signed in as
                </p>
                <p className="mt-0.5 truncate text-[13px] font-medium text-[#0B2239]">
                  {email}
                </p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Area */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-[22px] font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-[14px] text-[#475569]">
          Welcome back to your mathematics workspace.
        </p>

        <div className="mt-6 rounded-xl border border-[#E5E7EB] bg-white p-6">
          <p className="text-[14px] text-[#64748B]">
            Your courses, lectures, and problem sets will appear here.
          </p>
        </div>
      </main>
    </div>
  );
}