import React, { Suspense } from "react";
import { getPublicSettings, readDb } from "@/lib/db";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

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
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdf9f2] text-sm font-bold text-[#6e5d52]">
          Loading Maa Beta Kitchen...
        </div>
      }
    >
      <HomeLoader />
    </Suspense>
  );
}
