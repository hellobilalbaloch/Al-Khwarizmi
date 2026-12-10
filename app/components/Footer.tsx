import React from "react";
import Link from "next/link";
import logo from "@/public/al-khwarizmi.svg";

const primaryLinks = [
  { label: "Lectures", href: "/#lectures" },
  { label: "Articles", href: "/#articles" },
  { label: "Educational Resources", href: "/#resources" },
  { label: "Short Courses", href: "/#courses" },
];

const secondaryLinks = [
  { label: "Competitions", href: "/#competitions" },
  { label: "About us", href: "/#about" },
  { label: "Log in", href: "/login" },
  { label: "Sign up", href: "/signup" },
];

const logoSrc = typeof logo === "string" ? logo : logo.src;

export default function Footer() {
  return (
    <footer className="w-full overflow-x-clip border-t border-[#E5E7EB] bg-[#F8F8F7] text-[#0B2239]">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-xs">
            <div className="inline-flex items-center select-none py-1 pr-2">
              <img
                src={logoSrc}
                alt="Al-Khwarizmi Institute of Mathematics"
                className="h-9 w-auto max-w-[190px] shrink-0 object-contain sm:h-10 sm:max-w-[220px]"
              />
            </div>

            <p className="mt-4 text-[14px] leading-[1.6] text-[#475569]">
              Conceptual mathematics education, critical thinking, and structured
              reasoning.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16 md:mr-8">
            <ul className="space-y-2.5 text-[14px] text-[#475569]">
              {primaryLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#0B2239]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="space-y-2.5 text-[14px] text-[#475569]">
              {secondaryLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#0B2239]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#E5E7EB] pt-6 text-[13px] text-[#64748B]">
          © 2026 Al-Khwarizmi Institute of Mathematics. All rights reserved.
        </div>
      </div>
    </footer>
  );
}