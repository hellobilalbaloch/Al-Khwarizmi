"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import logo from "@/app/components/al-khwarizmi.svg";
import { supabase } from "@/app/lib/supabase/client";

const logoSrc = typeof logo === "string" ? logo : logo.src;

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    const emailRedirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/login`
        : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (data.session) {
      router.push("/");
      router.refresh();
    } else {
      setInfoMsg(
        "Account created. Check your inbox to confirm your email address before logging in."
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
            Create an account
          </h1>
          <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-[#475569]">
            Begin exploring structured mathematics from first principles.
          </p>
        </div>

        <form
          onSubmit={handleSignup}
          className="mt-8 space-y-5 border-t border-[#E5E7EB] pt-7"
        >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[14px] text-red-700"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-[14px] text-[#0B2239]"
            >
              {infoMsg}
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
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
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
              onChange={(e) => setEmail(e.target.value)}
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
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[15px] text-[#0B2239] placeholder:text-[#94A3B8] transition-colors focus:border-[#2060E8] focus:outline-none focus:ring-2 focus:ring-[#2060E8]/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-11 w-full cursor-pointer rounded-full bg-[#2060E8] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#184EC4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="mt-7 text-center text-[14px] text-[#475569]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#2060E8] hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}