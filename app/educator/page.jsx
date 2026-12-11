'use client';

import React from 'react';
import { ArrowUpRight, Globe, Mail, User } from 'lucide-react';

const educators = [
  {
    name: 'Muhammad Ibrahim',
    role: 'Founder & Instructor',
    specialty: 'Applied Mathematics',
    bio: 'Exploring the applications of mathematics in artificial intelligence, computing and modern technology.',
    imageUrl: '', // Add portrait URL here when ready (e.g. '/images/ibrahim.jpg')
    hasPortrait: false,
    links: [
      { label: 'LinkedIn', href: 'https://linkedin.com/in/' },
      { label: 'GitHub', href: 'https://' },
    ],
  },
  {
    name: 'Bilal Baloch',
    role: 'Mathematics Communicator',
    specialty: 'Mathematical Publications',
    bio: 'Explaining mathematical concepts through intuitive reasoning and real-world applications.',
    imageUrl: '',
    hasPortrait: false,
    links: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/bilal-b-778921450/' },
      { label: 'GitHub', href: 'https://github.com/hellobilalbaloch' },
    ],
  },
];

export function EducatorSection() {
  return (
    <section
      id="educator"
      className="w-full bg-[#F8F8F7] py-16 sm:py-20 text-[#0B2239]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A]">
          People behind the institute.
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10 items-stretch">
          {educators.map((person) => {
            const validLinks = (person.links || []).filter(
              (item) => item.href && item.href.trim().length > 0
            );

            return (
              <article key={person.name} className="flex flex-col">
                {person.hasPortrait && (
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#E2E8F0] flex items-center justify-center mb-5">
                    {person.imageUrl ? (
                      <img
                        src={person.imageUrl}
                        alt={person.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User
                        className="h-11 w-11 stroke-[1.5] text-[#94A3B8]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                )}

                <div
                  className={
                    person.hasPortrait
                      ? 'flex flex-1 flex-col justify-between space-y-4'
                      : 'flex flex-1 flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 space-y-5'
                  }
                >
                  <div className="space-y-1.5">
                    <h3 className="text-xl sm:text-[22px] font-bold tracking-tight text-[#0F172A]">
                      {person.name}
                    </h3>

                    <p className="text-sm sm:text-[15px] font-semibold text-[#2060E8]">
                      {person.role}
                    </p>

                    <p className="pt-0.5 text-sm sm:text-[15px] font-semibold text-[#1E293B]">
                      {person.specialty}
                    </p>

                    <p className="pt-1 text-sm sm:text-[15px] leading-relaxed text-[#475569]">
                      {person.bio}
                    </p>
                  </div>

                  {validLinks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 border-t border-[#E2E8F0] pt-4">
                      {validLinks.map((link) => {
                        const isMail = link.href.startsWith('mailto:');
                        return (
                          <a
                            key={`${person.name}-${link.label}`}
                            href={link.href}
                            target={isMail ? undefined : '_blank'}
                            rel={isMail ? undefined : 'noopener noreferrer'}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8F8F7] px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-[#334155] transition-colors hover:border-[#2060E8]/40 hover:bg-[#EFF6FF] hover:text-[#2060E8]"
                          >
                            {isMail ? (
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{link.label}</span>
                            {!isMail && (
                              <ArrowUpRight
                                className="h-3.5 w-3.5 opacity-75"
                                aria-hidden="true"
                              />
                            )}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function EducatorPage() {
  return (
    <main className="min-h-screen bg-[#F8F8F7]">
      <EducatorSection />
    </main>
  );
}