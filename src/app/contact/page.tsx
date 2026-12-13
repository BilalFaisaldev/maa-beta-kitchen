import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSettings } from "@/lib/db";
import ContactClient from "@/components/ContactClient";
import PageSkeleton from "@/components/PageSkeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Bulk Inquiries | Maa Beta Kitchen",
  description:
    "Contact Maa Beta Kitchen on phone, WhatsApp, or email for Karachi food delivery, kitchen pickup, and bulk family orders.",
};

async function ContactLoader() {
  const settings = await getPublicSettings();
  return <ContactClient initialSettings={settings} />;
}

export default function ContactPage() {
  return (
    <Suspense fallback={<PageSkeleton sectionTitle="Contact & Inquiries" />}>
      <ContactLoader />
    </Suspense>
  );
}
