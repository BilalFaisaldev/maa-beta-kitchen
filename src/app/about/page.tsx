import React, { Suspense } from "react";
import { getPublicSettings, readDb } from "@/lib/db";
import AboutClient from "@/components/AboutClient";

export const dynamic = "force-dynamic";

async function AboutLoader() {
  const [db, settings] = await Promise.all([readDb(), getPublicSettings()]);
  return (
    <AboutClient
      testimonials={db.testimonials}
      faqs={db.faqs}
      initialSettings={settings}
    />
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdf9f2] text-sm font-bold text-[#6e5d52]">
          Loading About Us...
        </div>
      }
    >
      <AboutLoader />
    </Suspense>
  );
}
