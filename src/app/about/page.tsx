import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSettings, readDb } from "@/lib/db";
import AboutClient from "@/components/AboutClient";
import PageSkeleton from "@/components/PageSkeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About & FAQ | Maa Beta Kitchen",
  description:
    "Learn how we prepare clean, hygienic Pakistani home-cooked food daily in Karachi, plus answers to common ordering FAQs.",
};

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
    <Suspense fallback={<PageSkeleton sectionTitle="About & FAQ" />}>
      <AboutLoader />
    </Suspense>
  );
}
