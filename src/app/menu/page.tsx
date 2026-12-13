import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSettings, readDb } from "@/lib/db";
import MenuPageClient from "@/components/MenuPageClient";
import PageSkeleton from "@/components/PageSkeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Full Menu | Maa Beta Kitchen",
  description:
    "Browse fresh homemade Biryani, Karahi, Nihari, Achar Gosht, Daal Channa, Daal Maash, Anda Channa, and crispy Golgappay in Karachi.",
};

async function MenuLoader() {
  const [db, settings] = await Promise.all([readDb(), getPublicSettings()]);
  return (
    <MenuPageClient initialMenu={db.menu} initialSettings={settings} />
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<PageSkeleton sectionTitle="Full Kitchen Menu" />}>
      <MenuLoader />
    </Suspense>
  );
}
