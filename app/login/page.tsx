"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import logo from "@/public/al-khwarizmi.svg";
import { getSupabaseBrowserClient } from "@/app/lib/supabase/supabase-browser";

const logoSrc = typeof logo === "string" ? logo : logo.src;
const DASHBOARD_PATH = "/dashboard";

interface AuthErrorLike {
  code?: string;
  message?: string;
}

function getFriendlyAuthError(error: AuthErrorLike | null | undefined): string {
  const code = error?.code ? error.code.toLowerCase() : "";
  const msg = error?.message ? error.message.toLowerCase() : "";

  if (
    code === "invalid_credentials" ||
    msg.includes("invalid login credentials")
  ) {
    return "Incorrect email or password. Please check your details and try again.";
  }

  if (
    code === "email_not_confirmed" ||
    msg.includes("email not confirmed")
  ) {
    return "Please verify your email address before signing in. Check your inbox for the confirmation link.";
  }

  if (
    code === "over_request_rate_limit" ||
    msg.includes("rate limit") ||
    msg.includes("too many requests")
  ) {
    return "Too many sign-in attempts. Please wait a few minutes and try again.";
  }

  if (
    code === "user_banned" ||
    msg.includes("banned") ||
    msg.includes("suspended")
  ) {
    return "Your account has been suspended. Please contact support for assistance.";
  }

  if (msg.includes("fetch") || msg.includes("network")) {
    return "Unable to connect. Please check your internet connection and try again.";
  }

  return "We couldn’t sign you in right now. Please try again in a moment.";
}

function sanitizeNextPath(rawNext: string | null): string {
  if (rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")) {
    return rawNext;
  }
  return DASHBOARD_PATH;
}

function getInitialRedirectTarget(): string {
  if (typeof window === "undefined") return DASHBOARD_PATH;
  const params = new URLSearchParams(window.location.search);
  return sanitizeNextPath(params.get("next"));
}

export default function LoginPage() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [redirectTarget] = useState<string>(getInitialRedirectTarget);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setErrorMsg(null);

    if (!supabase) {
      setErrorMsg(
        "Authentication service is not configured. Please check environment variables."
      );
      return;
    }

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        setLoading(false);
        setErrorMsg(getFriendlyAuthError(error));
        return;
      }

      if (!data?.user?.email_confirmed_at) {
        await supabase.auth.signOut();
        document.cookie = "alkh_auth=; path=/; max-age=0; SameSite=Lax";
        setLoading(false);
        setErrorMsg(
          "Please verify your email address first. Check your inbox for the confirmation link."
        );
        return;
      }

      document.cookie = "alkh_auth=1; path=/; max-age=604800; SameSite=Lax";
      window.location.assign(redirectTarget);
    } catch {
      setLoading(false);
      setErrorMsg(
        "Unable to connect. Please check your internet connection and try again."
      );
    }
  };

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#F8F8F7] px-4 py-10 text-[#0B2239] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            aria-label="Al-Khwarizmi Institute of Mathematics — Home"
            className="inline-flex items-center justify-center rounded-lg px-2 py-1 transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2060E8]/40"
          >
            <img
              src={logoSrc}
              alt="Al-Khwarizmi Institute of Mathematics"
              className="h-10 w-auto max-w-[220px] object-contain sm:h-11"
            />
          </Link>

          <h1 className="mt-7 text-[28px] font-bold tracking-[-0.025em] text-[#0B2239] sm:text-[32px]">
            Welcome back
          </h1>
          <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-[#475569]">
            Sign in to continue your study of mathematics from first principles.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          noValidate={false}
          className="mt-8 space-y-5 border-t border-[#E5E7EB] pt-7"
        >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[14px] leading-[1.5] text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-[14px] font-medium text-[#0B2239]"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="name@example.com"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[15px] text-[#0B2239] placeholder:text-[#94A3B8] transition-colors focus:border-[#2060E8] focus:outline-none focus:ring-2 focus:ring-[#2060E8]/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-[14px] font-medium text-[#0B2239]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Enter your password"
                className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white pl-3.5 pr-11 text-[15px] text-[#0B2239] placeholder:text-[#94A3B8] transition-colors focus:border-[#2060E8] focus:outline-none focus:ring-2 focus:ring-[#2060E8]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#64748B] hover:text-[#0B2239] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="mt-2 h-11 w-full cursor-pointer rounded-full bg-[#2060E8] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#184EC4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>

        <p className="mt-7 text-center text-[14px] text-[#475569]">
          New to Al-Khwarizmi?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#2060E8] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}