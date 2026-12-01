import React, { Suspense } from "react";
import { getPublicSettings, readDb } from "@/lib/db";
import MenuPageClient from "@/components/MenuPageClient";

export const dynamic = "force-dynamic";

async function MenuLoader() {
  const [db, settings] = await Promise.all([readDb(), getPublicSettings()]);
  return (
    <MenuPageClient initialMenu={db.menu} initialSettings={settings} />
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdf9f2] text-sm font-bold text-[#6e5d52]">
          Loading Restaurant Menu...
        </div>
      }
    >
      <MenuLoader />
    </Suspense>
  );
}
