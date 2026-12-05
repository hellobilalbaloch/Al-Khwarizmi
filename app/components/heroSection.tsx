"use client";

import React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Hero() {
  const handleScrollToAbout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById("about");
    if (element) {
      const offsetPosition =
        element.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      window.history.pushState(null, "", "/#about");
    }
  };

  return (
    <section className="w-full bg-[#F8F8F7] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-[44px] font-bold leading-[1.08] tracking-[-0.03em] text-[#11181C] sm:text-[60px] lg:text-[68px]">
            A deeper approach to{" "}
            <span className="text-[#2060E8]">mathematics education.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-[17px] leading-[1.6] text-[#4B5563] sm:text-[19px]">
            The Al-Khwarizmi Institute of Mathematics is dedicated to
            developing conceptual understanding, critical thinking and
            mathematical reasoning through lectures, articles, educational
            resources and competitions.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/signup"
              className={cn(
                buttonVariants(),
                "h-11 rounded-full bg-[#2060E8]  px-6 text-[15px] font-semibold text-white shadow-none hover:bg-[#184EC4]"
              )}
            >
              Explore mathematics
            </Link>

            <Link
              href="/#about"
              onClick={handleScrollToAbout}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-full border-[#D1D5DB] bg-white px-6 text-[15px] font-medium text-[#11181C] shadow-none hover:bg-[#F3F4F6]"
              )}
            >
              About us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}