import React, { Suspense } from "react";
import { getPublicSettings } from "@/lib/db";
import ContactClient from "@/components/ContactClient";

export const dynamic = "force-dynamic";

async function ContactLoader() {
  const settings = await getPublicSettings();
  return <ContactClient initialSettings={settings} />;
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdf9f2] text-sm font-bold text-[#6e5d52]">
          Loading Contact Page...
        </div>
      }
    >
      <ContactLoader />
    </Suspense>
  );
}
