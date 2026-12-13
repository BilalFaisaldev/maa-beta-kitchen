import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSettings, readDb } from "@/lib/db";
import CombosClient from "@/components/CombosClient";
import PageSkeleton from "@/components/PageSkeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meal Combos & Tiffins | Maa Beta Kitchen",
  description:
    "Explore daily meal combos and request custom lunch or family dawat bundles in Karachi.",
};

async function CombosLoader() {
  const [db, settings] = await Promise.all([readDb(), getPublicSettings()]);
  return (
    <CombosClient
      tiffinPlans={db.tiffinPlans}
      initialSettings={settings}
    />
  );
}

export default function CombosPage() {
  return (
    <Suspense fallback={<PageSkeleton sectionTitle="Meal Combos & Tiffins" />}>
      <CombosLoader />
    </Suspense>
  );
}
