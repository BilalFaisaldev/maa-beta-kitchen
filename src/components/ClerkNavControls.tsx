"use client";

import React from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";

export default function ClerkNavControls() {
  return (
    <>
      <Show when="signed-out">
        <Link
          href="/sign-in"
          className="rounded-xl border border-[#d8c8b6] bg-white px-3 py-2 text-xs font-bold text-[#23150b] transition hover:border-[#c87e1a] hover:text-[#9e5e0d]"
        >
          Sign In
        </Link>
      </Show>
      <Show when="signed-in">
        <Link
          href="/my-orders"
          className="hidden sm:inline-flex rounded-xl border border-[#e7d8c0] bg-white px-3 py-2 text-xs font-bold text-[#23150b] transition hover:border-[#c87e1a] hover:text-[#9e5e0d]"
        >
          My Orders
        </Link>
        <div className="flex items-center">
          <UserButton />
        </div>
      </Show>
    </>
  );
}
