'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trophy } from 'lucide-react';
import { BlueTopLoader } from '../blue-loader';

export default function CompetitionsComingSoonPage() {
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
          Competitions 
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] mt-0.5">
          Competitions &amp; Problem Sets
        </h1>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-12 text-center max-w-2xl">
        <div className="h-12 w-12 rounded-2xl bg-[#eff6ff] border border-blue-200/80 text-[#1d63ed] flex items-center justify-center mx-auto">
          <Trophy className="h-6 w-6" />
        </div>

        <span className="inline-block mt-5 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-600">
          Coming Soon
        </span>

        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mt-3">
          Structured reasoning challenges are on the way.
        </h2>

        <p className="text-sm text-slate-600 mt-2.5 leading-relaxed max-w-lg mx-auto">
          We are preparing timed problem-solving rounds and conceptual
          assessments designed around proof, logic, and first-principles
          thinking.
        </p>
      </div>
    </div>
  );
}