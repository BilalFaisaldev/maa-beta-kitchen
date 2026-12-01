"use client";

import React, { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

interface ClerkCheckoutHelperProps {
  customerName: string;
  onPrefillName: (name: string) => void;
}

export default function ClerkCheckoutHelper({
  customerName,
  onPrefillName,
}: ClerkCheckoutHelperProps) {
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (isLoaded && user && !customerName) {
      const fullName =
        user.fullName ||
        [user.firstName, user.lastName].filter(Boolean).join(" ");
      if (fullName) {
        onPrefillName(fullName);
      }
    }
  }, [isLoaded, user, customerName, onPrefillName]);

  if (!isLoaded || !user) return null;

  return (
    <div className="rounded-xl border border-[#cce0cd] bg-[#f4faf4] px-3 py-2 text-[11px] font-semibold text-[#2f5233]">
      Ordering as <strong>{user.fullName ?? user.primaryEmailAddress?.emailAddress}</strong> — order will be saved to My Orders.
    </div>
  );
}
