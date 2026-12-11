"use client";

import { useState } from "react";
import Link from "next/link";
import logo from "@/public/al-khwarizmi.svg";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  CirclePlay,
  Files,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const learnItems = [
  { label: "Lectures", hash: "lectures", icon: CirclePlay },
  { label: "Educational Resources", hash: "resources", icon: Files },
  { label: "Short Courses", hash: "courses", icon: GraduationCap },
];

const navLinks = [
  { label: "Articles", hash: "articles" },
  { label: "Competitions", hash: "competitions" },
  { label: "About us", hash: "about" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileLearnOpen, setMobileLearnOpen] = useState(true);
  const pathname = usePathname();

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string
  ) => {
    setMobileMenuOpen(false);

    if (pathname === "/") {
      const element = document.getElementById(hash);
      if (element) {
        e.preventDefault();
        const offsetPosition =
          element.getBoundingClientRect().top + window.scrollY - 72;

        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
        window.history.pushState(null, "", `/#${hash}`);
      }
    }
  };

  const logoSrc = typeof logo === "string" ? logo : logo.src;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E7EB] bg-[#F8F8F7]/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Al-Khwarizmi Institute of Mathematics — Home"
          onClick={(e) => {
            if (pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
              window.history.pushState(null, "", "/");
            }
          }}
          className="group inline-flex items-center rounded-lg py-1 pr-2 transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2060E8]/40"
        >
          <img
            src={logoSrc}
            alt="Al-Khwarizmi Institute of Mathematics"
            className="h-9 w-auto max-w-[190px] shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-10 sm:max-w-[220px]"
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 text-[15px] text-[#334155] transition-colors hover:text-[#0B2239] focus:outline-none">
              <span>Learn</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={14}
              className="w-64 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-sm"
            >
              {learnItems.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem
                    key={item.label}
                    className="p-0 focus:bg-[#F1F5F9]"
                    render={
                      <Link
                        href={`/#${item.hash}`}
                        onClick={(e) => handleNavClick(e, item.hash)}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[14px] text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0B2239]"
                      >
                        <Icon className="h-4 w-4 shrink-0 stroke-[1.75] text-[#475569]" />
                        <span>{item.label}</span>
                      </Link>
                    }
                  />
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={`/#${link.hash}`}
              onClick={(e) => handleNavClick(e, link.hash)}
              className="text-[15px] text-[#334155] transition-colors hover:text-[#0B2239]"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/educator"
            className={cn(
              "text-[15px] text-[#334155] transition-colors hover:text-[#0B2239]",
              pathname === "/educator" && "font-medium text-[#2060E8]"
            )}
          >
            Educator
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-10 rounded-full px-4 text-[14px] font-medium text-[#334155] hover:bg-[#EAECEF] hover:text-[#0B2239]"
            )}
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants(),
              "h-10 rounded-full bg-[#2060E8] px-5 text-[14px] font-semibold text-white hover:bg-[#184EC4]"
            )}
          >
            Sign up
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-md p-2 text-[#334155] hover:bg-black/5 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="max-h-[calc(100vh-68px)] space-y-3 overflow-y-auto border-t border-[#E5E7EB] bg-[#F8F8F7] px-4 pb-6 pt-4 md:hidden">
          <div>
            <button
              type="button"
              onClick={() => setMobileLearnOpen(!mobileLearnOpen)}
              className="flex w-full items-center justify-between px-2 py-1.5 text-xs font-medium uppercase tracking-wider text-[#64748B]"
            >
              <span>Learn</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  mobileLearnOpen && "rotate-180"
                )}
              />
            </button>
            {mobileLearnOpen && (
              <div className="mt-1 space-y-1">
                {learnItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={`/#${item.hash}`}
                      onClick={(e) => handleNavClick(e, item.hash)}
                      className="flex items-center gap-3 rounded-md px-2 py-2 text-[15px] text-[#334155] hover:bg-black/5 hover:text-[#0B2239]"
                    >
                      <Icon className="h-4 w-4 shrink-0 stroke-[1.75] text-[#475569]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-1 border-t border-[#E5E7EB] pt-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={`/#${link.hash}`}
                onClick={(e) => handleNavClick(e, link.hash)}
                className="block rounded-md px-2 py-2 text-[15px] text-[#334155] hover:bg-black/5 hover:text-[#0B2239]"
              >
                {link.label}
              </Link>
            ))}

            <Link
              href="/educator"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block rounded-md px-2 py-2 text-[15px] text-[#334155] hover:bg-black/5 hover:text-[#0B2239]",
                pathname === "/educator" && "font-medium text-[#2060E8]"
              )}
            >
              Educator
            </Link>
          </div>

          <div className="flex items-center gap-3 border-t border-[#E5E7EB] pt-4">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 flex-1 rounded-full border-[#CBD5E1] text-[14px] font-medium text-[#334155]"
              )}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                buttonVariants(),
                "h-10 flex-1 rounded-full bg-[#2060E8] text-[14px] font-semibold text-white hover:bg-[#184EC4]"
              )}
            >
              Sign up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}