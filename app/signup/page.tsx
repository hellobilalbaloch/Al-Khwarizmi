"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import logo from "@/public/al-khwarizmi.svg";
import { getSupabaseBrowserClient } from "@/app/lib/supabase/supabase-browser";

export const dynamic = "force-dynamic";

const logoSrc = typeof logo === "string" ? logo : logo.src;

const BLOCKED_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "fake.com",
  "mailinator.com",
  "tempmail.com",
  "guerrillamail.com",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
]);

interface AuthErrorLike {
  code?: string;
  message?: string;
}

function validateRealEmail(rawEmail: string): string | null {
  const cleaned = rawEmail.trim().toLowerCase();
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

  if (!emailRegex.test(cleaned)) {
    return "Please enter a valid email address (for example, name@gmail.com).";
  }

  const [localPart, domain] = cleaned.split("@");

  if (BLOCKED_EMAIL_DOMAINS.has(domain)) {
    return "Disposable or placeholder email domains are not allowed. Please use your real email address.";
  }

  if (domain === "gmail.com" && /^\d+$/.test(localPart)) {
    return "Please enter a valid personal email address.";
  }

  return null;
}

function getFriendlySignupError(error: AuthErrorLike | null | undefined): string {
  const code = error?.code ? error.code.toLowerCase() : "";
  const msg = error?.message ? error.message.toLowerCase() : "";

  if (
    code === "user_already_exists" ||
    msg.includes("already registered") ||
    msg.includes("already exists")
  ) {
    return "An account with this email already exists. Please log in instead.";
  }

  if (code === "weak_password" || msg.includes("password")) {
    return "Please choose a stronger password (at least 6 characters).";
  }

  if (
    code === "over_email_send_rate_limit" ||
    msg.includes("rate limit") ||
    msg.includes("too many requests")
  ) {
    return "Too many verification emails sent. Please wait a few minutes and try again.";
  }

  if (msg.includes("fetch") || msg.includes("network")) {
    return "Unable to connect. Please check your internet connection and try again.";
  }

  return (
    error?.message ||
    "We couldn’t create your account right now. Please try again."
  );
}

export default function SignupPage() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signupComplete, setSignupComplete] = useState<boolean>(false);

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setErrorMsg(null);

    const emailValidationError = validateRealEmail(email);
    if (emailValidationError) {
      setErrorMsg(emailValidationError);
      return;
    }

    if (!supabase) {
      setErrorMsg(
        "Authentication service is not configured. Please check environment variables."
      );
      return;
    }

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/login`
          : undefined;

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo,
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        setLoading(false);
        setErrorMsg(getFriendlySignupError(error));
        return;
      }

      if (
        data?.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setLoading(false);
        setErrorMsg(
          "An account with this email already exists. Please log in instead."
        );
        return;
      }

      await supabase.auth.signOut();
      document.cookie = "alkh_auth=; path=/; max-age=0; SameSite=Lax";

      setEmail(normalizedEmail);
      setLoading(false);
      setSignupComplete(true);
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
            Create your account
          </h1>
          <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-[#475569]">
            Begin your structured study of mathematics from first principles.
          </p>
        </div>

        <div className="mt-8 border-t border-[#E5E7EB] pt-7">
          {signupComplete ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-5 text-center"
            >
              <h2 className="text-[17px] font-semibold text-[#0B2239]">
                Verify your email to continue
              </h2>
              <p className="mt-1.5 text-[14px] leading-[1.6] text-[#475569]">
                We sent a verification link to{" "}
                <span className="font-medium text-[#0B2239]">{email}</span>.
                Open your inbox and confirm your email address, then log in to
                access your dashboard.
              </p>
              <Link
                href="/login"
                className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#2060E8] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#184EC4]"
              >
                Go to Log in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-5">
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
                  htmlFor="fullName"
                  className="block text-[14px] font-medium text-[#0B2239]"
                >
                  Full name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Enter your full name"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[15px] text-[#0B2239] placeholder:text-[#94A3B8] transition-colors focus:border-[#2060E8] focus:outline-none focus:ring-2 focus:ring-[#2060E8]/20"
                />
              </div>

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
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Create a password (min. 6 characters)"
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
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}
        </div>

        {!signupComplete && (
          <p className="mt-7 text-center text-[14px] text-[#475569]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#2060E8] hover:underline"
            >
              Log in
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}