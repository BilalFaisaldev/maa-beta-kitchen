import React, { Suspense } from "react";
import { getPublicSettings, readDb } from "@/lib/db";
import CombosClient from "@/components/CombosClient";

export const dynamic = "force-dynamic";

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
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdf9f2] text-sm font-bold text-[#6e5d52]">
          Loading Meal Combos...
        </div>
      }
    >
      <CombosLoader />
    </Suspense>
  );
}
