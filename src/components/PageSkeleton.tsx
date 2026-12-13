import React from "react";
import { SITE_CONFIG } from "@/lib/site-config";

export default function PageSkeleton({ sectionTitle }: { sectionTitle?: string }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fdf9f2]">
      <header className="border-b border-[#e7d8c0] bg-[#fdf9f2]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#e7d8c0] bg-white p-0.5 shadow-sm sm:h-12 sm:w-12">
              <img
                src="/images/logo.jpg"
                alt={`${SITE_CONFIG.kitchenName} Logo`}
                width={48}
                height={48}
                loading="eager"
                decoding="sync"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-serif text-base font-extrabold tracking-tight text-[#23150b] sm:text-xl">
                {SITE_CONFIG.kitchenName}
              </p>
              <p className="text-[11px] font-medium text-[#6e5d52]">
                {sectionTitle || SITE_CONFIG.tagline}
              </p>
            </div>
          </div>
          <div className="h-9 w-24 animate-pulse rounded-xl bg-[#e7d8c0]/60" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="h-10 w-64 max-w-full animate-pulse rounded-2xl bg-[#e7d8c0]/60" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded-xl bg-[#f0e4d2]" />
          <div className="grid gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-[#e7d8c0] bg-white/80 p-5"
              >
                <div className="h-36 rounded-xl bg-[#f6ede0]" />
                <div className="mt-4 h-5 w-2/3 rounded-lg bg-[#efe2cf]" />
                <div className="mt-2 h-4 w-full rounded-lg bg-[#f6ede0]" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
