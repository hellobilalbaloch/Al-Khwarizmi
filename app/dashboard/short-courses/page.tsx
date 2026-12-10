'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { BlueTopLoader } from '../blue-loader';

export default function ShortCoursesComingSoonPage() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 220);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <BlueTopLoader active={loading} />

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1d63ed]">
          Short Courses
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] mt-0.5">
          Focused Learning Modules
        </h1>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-12 text-center max-w-2xl">
        <div className="h-12 w-12 rounded-2xl bg-[#eff6ff] border border-blue-200/80 text-[#1d63ed] flex items-center justify-center mx-auto">
          <GraduationCap className="h-6 w-6" />
        </div>

        <span className="inline-block mt-5 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-600">
          Coming Soon
        </span>

        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mt-3">
          Focused short courses are in development.
        </h2>

        <p className="text-sm text-slate-600 mt-2.5 leading-relaxed max-w-lg mx-auto">
          Concise, topic-focused tracks covering core mathematical methods and
          problem-solving frameworks will be published here soon.
        </p>
      </div>
    </div>
  );
}