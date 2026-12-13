import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSettings, readDb } from "@/lib/db";
import HomeClient from "@/components/HomeClient";
import PageSkeleton from "@/components/PageSkeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Maa Beta Kitchen | Home-Cooked Biryani, Karahi, Nihari & Golgappay",
  description:
    "Fresh home-cooked Pakistani Biryani, Achar Gosht, Daal Maash, Anda Channa, Chicken Karahi, Chicken Nihari & crispy Golgappay in Karachi.",
};

async function HomeLoader() {
  const [db, settings] = await Promise.all([readDb(), getPublicSettings()]);
  const featuredMenu = db.menu.filter((m) => !m.isComingSoon);
  const comingSoonDrinks = db.menu.filter((m) => m.isComingSoon);
  const featuredCombo = db.tiffinPlans[1] ?? db.tiffinPlans[0] ?? null;

  return (
    <HomeClient
      featuredMenu={featuredMenu}
      comingSoonDrinks={comingSoonDrinks}
      featuredCombo={featuredCombo}
      testimonials={db.testimonials}
      initialSettings={settings}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomeLoader />
    </Suspense>
  );
}
