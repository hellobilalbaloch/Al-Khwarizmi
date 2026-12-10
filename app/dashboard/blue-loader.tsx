'use client';

import React from 'react';

interface BlueTopLoaderProps {
  active: boolean;
}

export function BlueTopLoader({ active }: BlueTopLoaderProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-blue-100/80 overflow-hidden pointer-events-none"
    >
      <div className="h-full w-1/2 bg-gradient-to-r from-[#1d63ed] via-[#3b82f6] to-[#1d63ed] animate-blue-sweep rounded-full" />
    </div>
  );
}

interface BlueInlineLoaderProps {
  label?: string;
}

export function BlueInlineLoader({ label = 'Loading...' }: BlueInlineLoaderProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-3">
      <div className="h-1 w-full bg-blue-100 rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-[#1d63ed] animate-blue-sweep rounded-full" />
      </div>
      <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
        <span className="h-2 w-2 rounded-full bg-[#1d63ed] animate-ping" />
        <span>{label}</span>
      </div>
    </div>
  );
}