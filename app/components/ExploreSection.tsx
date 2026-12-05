"use client";

import React from "react";
import Link from "next/link";
import {
  CirclePlay,
  BookOpen,
  FileText,
  Trophy,
  GraduationCap,
} from "lucide-react";

const exploreItems = [
  {
    id: "lectures",
    title: "Lectures",
    description:
      "Understand mathematical concepts through in-depth lectures that emphasize reasoning, conceptual understanding and real-world applications.",
    icon: CirclePlay,
    linkText: "Explore lectures",
    hash: "lectures",
  },
  {
    id: "articles",
    title: "Articles",
    description:
      "Explore mathematical ideas, scientific applications and intellectual perspectives through articles that encourage curiosity and independent learning.",
    icon: BookOpen,
    linkText: "Read articles",
    hash: "articles",
  },
  {
    id: "resources",
    title: "Educational Resources",
    description:
      "Access free notes, exercises and supplementary learning materials designed to strengthen your mathematical understanding.",
    icon: FileText,
    linkText: "Explore resources",
    hash: "resources",
  },
  {
    id: "competitions",
    title: "Mathematics Competitions",
    description:
      "Challenge your critical thinking, mathematical reasoning and problem-solving abilities through intellectually engaging competitions.",
    icon: Trophy,
  },
  {
    id: "courses",
    title: "Short Courses",
    description:
      "Develop a deeper understanding of specific areas of mathematics through focused and structured short courses.",
    icon: GraduationCap,
  },
];

export default function ExploreSection() {
  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string
  ) => {
    if (window.location.pathname === "/") {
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

  return (
    <section
      id="learn"
      className="w-full scroll-mt-24 overflow-x-clip border-t border-[#E5E7EB] bg-[#F8F8F7] py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-[#0B2239] sm:text-[36px] lg:text-[42px]">
          Explore mathematics with us
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 sm:mt-12 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-10">
          {exploreItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                id={item.id}
                className="flex min-w-0 scroll-mt-24 flex-col items-start border-t border-[#E5E7EB] pt-5 sm:pt-6"
              >
                <Icon
                  className="h-6 w-6 shrink-0 text-[#0B2239] sm:h-7 sm:w-7"
                  strokeWidth={1.75}
                />

                <h3 className="mt-4 text-[19px] font-semibold leading-snug tracking-tight text-[#0B2239] sm:mt-5 sm:text-[21px]">
                  {item.title}
                </h3>

                <p className="mt-2.5 break-words text-[15px] leading-[1.65] text-[#475569] sm:mt-3">
                  {item.description}
                </p>

                {item.hash && item.linkText && (
                  <Link
                    href={`/#${item.hash}`}
                    onClick={(e) => handleSmoothScroll(e, item.hash!)}
                    className="mt-5 inline-block text-[14px] font-medium text-[#0B2239] transition-colors hover:text-[#475569] sm:mt-6 sm:text-[15px]"
                  >
                    {item.linkText}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}