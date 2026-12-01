import React from "react";
import Link from "next/link";
import { getOrderById, getPublicSettings } from "@/lib/db";
import ReceiptClient from "@/components/ReceiptClient";

export const dynamic = "force-dynamic";

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, settings] = await Promise.all([
    getOrderById(id),
    getPublicSettings(),
  ]);

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdf9f2] px-4 text-center">
        <h1 className="font-serif text-2xl font-bold text-[#23150b]">
          Receipt Not Found
        </h1>
        <p className="mt-2 text-sm text-[#6e5d52]">
          No order found with ID &ldquo;{id}&rdquo;.
        </p>
        <Link
          href="/track"
          className="mt-4 rounded-xl bg-[#c87e1a] px-5 py-2.5 text-xs font-bold text-white"
        >
          Go to Order Tracker
        </Link>
      </div>
    );
  }

  return <ReceiptClient order={order} settings={settings} />;
}
